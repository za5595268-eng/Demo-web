import { PRODUCTS } from '../data/products';
import { AssistantMessage, AssistantRecommendation, Size } from '../types';

interface ParsedProfile {
  heightCm: number | null;
  weightKg: number | null;
  fitPref: 'slim' | 'regular' | 'relaxed' | 'oversized';
  weather: 'warm' | 'mild' | 'cool';
  occasion: 'everyday' | 'smart' | 'utility' | 'layering';
}

function parseUserQuery(raw: string): ParsedProfile {
  const input = raw.toLowerCase();

  // Parse height: e.g. 5'8", 5'10, 5ft 9, 173cm, 1.78m
  let heightCm: number | null = null;
  const ftInMatch = input.match(/(\d)\s*(?:'|ft|foot|feet)\s*(\d{1,2})?/);
  const cmMatch = input.match(/(\d{3})\s*cm/);
  const mMatch = input.match(/(1\.\d{2})\s*m\b/);

  if (ftInMatch) {
    const feet = parseInt(ftInMatch[1], 10);
    const inches = ftInMatch[2] ? parseInt(ftInMatch[2], 10) : 0;
    heightCm = Math.round((feet * 12 + inches) * 2.54);
  } else if (cmMatch) {
    heightCm = parseInt(cmMatch[1], 10);
  } else if (mMatch) {
    heightCm = Math.round(parseFloat(mMatch[1]) * 100);
  }

  // Parse weight: e.g. 68kg, 150lbs, 165 lb
  let weightKg: number | null = null;
  const kgMatch = input.match(/(\d{2,3})\s*(?:kg|kilos?)/);
  const lbMatch = input.match(/(\d{2,3})\s*(?:lbs?|pounds?)/);

  if (kgMatch) {
    weightKg = parseInt(kgMatch[1], 10);
  } else if (lbMatch) {
    weightKg = Math.round(parseInt(lbMatch[1], 10) * 0.4536);
  }

  // Fit preference
  let fitPref: ParsedProfile['fitPref'] = 'relaxed';
  if (/\b(slim|fitted|tailored|snug|tight)\b/.test(input)) {
    fitPref = 'slim';
  } else if (/\b(oversized|baggy|boxy|loose|drape|wide)\b/.test(input)) {
    fitPref = 'oversized';
  } else if (/\b(regular|standard|classic|normal)\b/.test(input)) {
    fitPref = 'regular';
  } else if (/\b(relaxed|comfy|comfortable|easy)\b/.test(input)) {
    fitPref = 'relaxed';
  }

  // Weather
  let weather: ParsedProfile['weather'] = 'mild';
  if (/\b(hot|warm|summer|humid|sunny|tropical|heat|beach)\b/.test(input)) {
    weather = 'warm';
  } else if (/\b(cold|cool|chilly|winter|fall|autumn|windy|rain|layer)\b/.test(input)) {
    weather = 'cool';
  }

  // Occasion
  let occasion: ParsedProfile['occasion'] = 'everyday';
  if (/\b(dinner|office|work|smart|date|event|dressy|evening|minimal)\b/.test(input)) {
    occasion = 'smart';
  } else if (/\b(utility|street|cargo|skate|travel|commute)\b/.test(input)) {
    occasion = 'utility';
  } else if (/\b(layer|jacket|hoodie|outerwear)\b/.test(input)) {
    occasion = 'layering';
  }

  return { heightCm, weightKg, fitPref, weather, occasion };
}

function computeRecommendedSize(profile: ParsedProfile): {
  topSize: Size;
  bottomSize: Size;
  explanation: string;
} {
  // Base score from height and weight
  let score = 1.5; // Default Medium-ish

  if (profile.heightCm !== null && profile.weightKg !== null) {
    if (profile.weightKg < 60 && profile.heightCm < 170) score = 0; // S
    else if (profile.weightKg < 68 && profile.heightCm < 176) score = 1; // M
    else if (profile.weightKg <= 76 && profile.heightCm <= 182) score = 1.4; // M
    else if (profile.weightKg <= 86 && profile.heightCm <= 188) score = 2.2; // L
    else score = 3; // XL
  } else if (profile.weightKg !== null) {
    if (profile.weightKg < 62) score = 0;
    else if (profile.weightKg <= 74) score = 1.2;
    else if (profile.weightKg <= 86) score = 2.2;
    else score = 3;
  } else if (profile.heightCm !== null) {
    if (profile.heightCm < 168) score = 0.3;
    else if (profile.heightCm <= 178) score = 1.2;
    else if (profile.heightCm <= 186) score = 2.2;
    else score = 3;
  }

  // Adjust for fit preference
  // Note: Verve Threads tops already carry a boxy relaxed block
  let topScore = score;
  let bottomScore = score;

  if (profile.fitPref === 'slim') {
    topScore -= 0.7;
    bottomScore -= 0.4;
  } else if (profile.fitPref === 'oversized') {
    topScore += 0.7;
    bottomScore += 0.4;
  }

  const toSize = (val: number): Size => {
    if (val < 0.6) return 'S';
    if (val < 1.75) return 'M';
    if (val < 2.65) return 'L';
    return 'XL';
  };

  const topSize = toSize(topScore);
  const bottomSize = toSize(bottomScore);

  const heightStr = profile.heightCm ? `${profile.heightCm} cm` : null;
  const weightStr = profile.weightKg ? `${profile.weightKg} kg` : null;
  const metrics = [heightStr, weightStr].filter(Boolean).join(' · ');

  const fitCopy: Record<ParsedProfile['fitPref'], string> = {
    slim: 'Because our blocks are naturally boxy, sizing carefully preserves a sharper shoulder line.',
    regular: 'This keeps clean sleeve and hem proportions without excess bulk.',
    relaxed: 'This maintains our signature relaxed streetwear drape across shoulders and chest.',
    oversized: 'This gives intentional volume and dropped-shoulder drape for layering.',
  };

  const explanation = metrics
    ? `For ${metrics} with a ${profile.fitPref} fit preference, we recommend Size ${topSize} for tops/outerwear and Size ${bottomSize} for bottoms. ${fitCopy[profile.fitPref]}`
    : `For a ${profile.fitPref} fit, we recommend starting with Size ${topSize} in tops/outerwear and Size ${bottomSize} in bottoms. ${fitCopy[profile.fitPref]}`;

  return { topSize, bottomSize, explanation };
}

export function generateStyleRecommendation(userText: string): AssistantMessage {
  const profile = parseUserQuery(userText);
  const { topSize, bottomSize, explanation } = computeRecommendedSize(profile);

  const tee = PRODUCTS.find((p) => p.id === 'heavyweight-oversized-tee')!;
  const cargo = PRODUCTS.find((p) => p.id === 'relaxed-cargo-pants')!;
  const hoodie = PRODUCTS.find((p) => p.id === 'structured-box-hoodie')!;
  const linen = PRODUCTS.find((p) => p.id === 'camp-linen-shirt')!;
  const jacket = PRODUCTS.find((p) => p.id === 'cropped-workwear-jacket')!;
  const trousers = PRODUCTS.find((p) => p.id === 'pleated-wide-trousers')!;

  let picks: AssistantRecommendation[] = [];

  if (profile.weather === 'warm') {
    picks = [
      {
        product: profile.occasion === 'smart' ? linen : tee,
        recommendedSize: topSize,
        recommendedColor: (profile.occasion === 'smart' ? linen : tee).colors[0],
        reason:
          profile.occasion === 'smart'
            ? 'Breathable 175gsm Belgian flax linen with an open camp collar for warm evenings.'
            : '310gsm combed organic cotton holds structure cleanly without clinging in warm air.',
      },
      {
        product: profile.occasion === 'utility' ? cargo : trousers,
        recommendedSize: bottomSize,
        recommendedColor: (profile.occasion === 'utility' ? cargo : trousers).colors[0],
        reason:
          profile.occasion === 'utility'
            ? 'Lightweight ripstop weave breathes well while offering functional utility pockets.'
            : 'Fluid wide-leg wool-twill drapes lightly for effortless airflow.',
      },
    ];
  } else if (profile.weather === 'cool') {
    picks = [
      {
        product: jacket,
        recommendedSize: topSize,
        recommendedColor: jacket.colors[0],
        reason: '12oz brushed-lined washed canvas blocks wind with a crisp cropped silhouette.',
      },
      {
        product: hoodie,
        recommendedSize: topSize,
        recommendedColor: hoodie.colors[0],
        reason: '480gsm French terry layers cleanly beneath outerwear for substantial warmth.',
      },
    ];
    if (profile.occasion === 'smart') {
      picks[1] = {
        product: trousers,
        recommendedSize: bottomSize,
        recommendedColor: trousers.colors[0],
        reason: '290gsm pleated wool-twill grounds cropped outerwear with refined drape.',
      };
    }
  } else {
    // Mild weather
    if (profile.occasion === 'smart') {
      picks = [
        {
          product: linen,
          recommendedSize: topSize,
          recommendedColor: linen.colors[0],
          reason: 'Refined camp collar silhouette that dresses up effortlessly in mild temperatures.',
        },
        {
          product: trousers,
          recommendedSize: bottomSize,
          recommendedColor: trousers.colors[0],
          reason: 'Clean double-pleated drape balanced for smart-casual everyday wear.',
        },
      ];
    } else if (profile.occasion === 'layering') {
      picks = [
        {
          product: hoodie,
          recommendedSize: topSize,
          recommendedColor: hoodie.colors[0],
          reason: 'Dense 480gsm French terry works standalone in mild weather.',
        },
        {
          product: cargo,
          recommendedSize: bottomSize,
          recommendedColor: cargo.colors[0],
          reason: 'Articulated straight-leg cargos complete an understated daily uniform.',
        },
      ];
    } else {
      picks = [
        {
          product: tee,
          recommendedSize: topSize,
          recommendedColor: tee.colors[0],
          reason: 'Our 310gsm Bone tee anchors mild-weather looks with crisp dropped shoulders.',
        },
        {
          product: cargo,
          recommendedSize: bottomSize,
          recommendedColor: cargo.colors[0],
          reason: 'Slate Olive ripstop cargos add clean structure and everyday utility.',
        },
      ];
    }
  }

  return {
    id: `asst-${Date.now()}`,
    sender: 'assistant',
    text: explanation,
    recommendedSizeSummary:
      topSize === bottomSize
        ? `Recommended Size: ${topSize}`
        : `Tops: ${topSize} · Bottoms: ${bottomSize}`,
    recommendations: picks,
  };
}
