/**
 * Dedicated Diabetes Care AI Engine (Built from Scratch - Zero External API Required)
 * Uses structured clinical knowledge base, intent scoring, and keyword matching.
 */

const KNOWLEDGE_BASE = [
    {
        id: 'hypoglycemia',
        keywords: ['low', 'hypo', 'hypoglycemia', 'below 70', 'shaky', 'dizzy', 'sweating', '15-15', 'crash'],
        title: 'Low Blood Sugar (Hypoglycemia < 70 mg/dL)',
        response: `**Immediate Action — Follow the 15-15 Rule:**\n1. Consume **15 grams of fast-acting carbohydrates** (e.g., 4 oz fruit juice, 3–4 glucose tablets, or 1 tbsp honey/sugar).\n2. Wait **15 minutes** and recheck your blood glucose.\n3. If still below 70 mg/dL, repeat another 15g of fast-acting carbs.\n4. Once above 70 mg/dL, eat a small snack with protein/complex carbs if your next meal is over an hour away.\n\n*Disclaimer: If unconscious or unable to swallow, seek emergency medical help immediately and consult your doctor.*`
    },
    {
        id: 'hyperglycemia',
        keywords: ['high', 'hyper', 'hyperglycemia', 'above 180', 'above 250', 'ketone', 'thirsty', 'frequent urination', 'spike'],
        title: 'High Blood Sugar (Hyperglycemia)',
        response: `**Managing Elevated Blood Glucose (> 180 mg/dL):**\n1. **Hydrate:** Drink plenty of plain water to help flush excess glucose.\n2. **Check Ketones:** If your reading is **> 250 mg/dL**, test for urine/blood ketones.\n3. **Medication:** Take any prescribed correction insulin as directed by your care plan.\n4. **Light Activity:** If ketones are negative, a gentle 15–20 minute walk can help lower glucose.\n\n*Disclaimer: Seek urgent medical care if you have moderate/large ketones, nausea, or vomiting. Always consult your doctor.*`
    },
    {
        id: 'diet',
        keywords: ['diet', 'food', 'eat', 'meal', 'carb', 'carbs', 'breakfast', 'lunch', 'dinner', 'snack', 'sugar', 'fruit', 'rice', 'glycemic'],
        title: 'Diabetes-Friendly Nutrition & Diet',
        response: `**Balanced Diabetes Meal Planning (Plate Method):**\n- **1/2 Plate Non-Starchy Vegetables:** Spinach, broccoli, cauliflower, bell peppers, cucumbers.\n- **1/4 Plate Lean Protein:** Grilled chicken, fish, tofu, eggs, lentils, or Greek yogurt.\n- **1/4 Plate Complex Carbs:** Quinoa, brown rice, oats, whole-grain roti, or sweet potato.\n- **Healthy Fats:** Avocado, almonds, walnuts, chia seeds, olive oil.\n\n*Tip:* Pair carbohydrates with fiber and protein to prevent sharp post-meal spikes. Consult a registered dietitian or doctor for personalized targets.*`
    },
    {
        id: 'exercise',
        keywords: ['exercise', 'workout', 'walk', 'walking', 'gym', 'run', 'yoga', 'activity', 'fitness'],
        title: 'Exercise & Blood Sugar Control',
        response: `**Safe Exercise Guidelines for Diabetes:**\n- Aim for **150 minutes/week** of moderate aerobic activity (brisk walking, cycling, swimming) plus 2 days of strength training.\n- **Check Before & After:** Test glucose before exercising. If < 100 mg/dL, have a small 15g carb snack first.\n- **Post-Meal Walks:** A 10–15 minute walk after meals significantly blunts post-meal glucose spikes.\n\n*Disclaimer: Carry fast-acting carbs during workouts and consult your doctor before starting intense exercise.*`
    },
    {
        id: 'hba1c',
        keywords: ['a1c', 'hba1c', 'average', '3 months', 'target', 'normal', 'range', 'tir', 'time in range'],
        title: 'HbA1c & Target Glucose Ranges',
        response: `**Standard Clinical Targets (ADA Guidelines):**\n- **HbA1c:** < 7.0% for most non-pregnant adults (reflects 2–3 month average).\n- **Fasting / Pre-Meal Glucose:** 80–130 mg/dL.\n- **Post-Meal (1–2 hrs after eating):** < 180 mg/dL.\n- **Time in Range (70–180 mg/dL):** Aim for > 70% of the day.\n\n*Disclaimer: Your personal targets may vary based on age and health history—confirm with your doctor.*`
    },
    {
        id: 'medication',
        keywords: ['medicine', 'medication', 'metformin', 'insulin', 'glp', 'ozempic', 'dose', 'pill', 'tablet', 'injection'],
        title: 'Diabetes Medications Overview',
        response: `**Common Diabetes Medication Classes:**\n- **Metformin:** First-line Type 2 medication that lowers liver glucose production and improves insulin sensitivity.\n- **Insulin (Basal/Bolus):** Essential for Type 1 and some Type 2 plans to directly regulate blood glucose.\n- **GLP-1 Receptor Agonists / SGLT2 Inhibitors:** Help lower glucose while supporting heart and kidney health.\n\n*Disclaimer: Never skip or alter your prescribed dosage without speaking to your doctor.*`
    },
    {
        id: 'morning_high',
        keywords: ['morning', 'dawn', 'fasting', 'wake up', 'overnight'],
        title: 'High Morning Blood Sugar (Dawn Phenomenon)',
        response: `**Why Morning Glucose Can Be High:**\n1. **Dawn Phenomenon:** Early-morning hormones (cortisol, growth hormone) signal the liver to release glucose.\n2. **Late-Night Carbs:** Heavy or high-carb dinners can keep overnight levels elevated.\n\n**What Helps:**\n- Eat dinner earlier with balanced protein/fiber.\n- Take a light evening walk.\n- Discuss basal insulin or evening medication timing with your doctor.*`
    }
];

const SUGGESTED_QUESTIONS = [
    'What should I do for low blood sugar?',
    'Best foods for Type 2 diabetes?',
    'How does exercise affect glucose?',
    'What is a normal HbA1c and target range?',
    'Why is my morning blood sugar high?',
    'How to manage high blood sugar?'
];

function generateResponse(message) {
    if (!message || typeof message !== 'string') {
        return 'Please enter a question about diabetes care, blood sugar, diet, exercise, or medications.';
    }

    const lower = message.toLowerCase().trim();

    if (/^(hi|hello|hey|namaste|good morning|good evening)\b/.test(lower)) {
        return `Hello! I'm your dedicated **Diabetes Care AI Assistant** (running locally with zero external APIs).\n\nYou can ask me about:\n- **Low or High Blood Sugar** management\n- **Diet & Meal Planning**\n- **Exercise & HbA1c Targets**\n- **Medications & Morning Spikes**\n\n*Always consult your doctor for personalized medical advice.*`;
    }

    let bestMatch = null;
    let bestScore = 0;

    for (const item of KNOWLEDGE_BASE) {
        let score = 0;
        for (const kw of item.keywords) {
            if (lower.includes(kw)) {
                score += kw.includes(' ') ? 2 : 1;
            }
        }
        if (score > bestScore) {
            bestScore = score;
            bestMatch = item;
        }
    }

    if (bestMatch && bestScore > 0) {
        return `### ${bestMatch.title}\n\n${bestMatch.response}`;
    }

    return `I'm here to help with your diabetes care! While I didn't find an exact match for *"${message}"*, here is general guidance:\n\n- **Monitor Regularly:** Track fasting and 2-hour post-meal readings in the **Sugar Tracker**.\n- **Target Range:** Aim for 80–130 mg/dL before meals and < 180 mg/dL after meals.\n- **Balanced Meals:** Focus on non-starchy vegetables, lean protein, and whole grains.\n\nTry asking about **low blood sugar**, **diet**, **exercise**, **HbA1c**, or **medications**.\n\n*Disclaimer: Please consult your doctor for specific medical advice.*`;
}

module.exports = {
    generateResponse,
    SUGGESTED_QUESTIONS
};
