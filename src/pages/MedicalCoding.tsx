import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileCode, 
  ClipboardList, 
  Activity, 
  Search, 
  Copy, 
  X, 
  Clock, 
  Check, 
  ChevronRight, 
  BookOpen, 
  Info,
  Heart,
  Wind,
  Utensils,
  Bone,
  Brain,
  Smile,
  AlertTriangle,
  Droplets,
  Stethoscope,
  Package,
  Star,
  Calendar,
  Building,
  FlaskConical,
  Scan,
  Eye,
  Syringe,
  Truck,
  Pill,
  Ambulance
} from 'lucide-react';

interface CodingItem {
  code: string;
  name: string;
  category: string;
  subcategory: string;
  description: string;
  keywords: string[];
}

// Compact, Token-optimized datasets spanning 130+ entries for Internal Medicine
const ICD10_DATA: CodingItem[] = [
  // Cardiovascular (10)
  { code: "I10", name: "Essential (Primary) Hypertension", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "High blood pressure with no identifiable secondary cause. It remains a major risk factor for cardio-renal, cerebral, and vascular diseases.", keywords: ["hypertension", "high bp", "cardiovascular"] },
  { code: "I11", name: "Hypertensive Heart Disease", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "Heart disease caused by long-standing high blood pressure, leading to left ventricular hypertrophy or failure.", keywords: ["hypertensive heart", "lvh", "enlarged heart"] },
  { code: "I20", name: "Angina Pectoris", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "Transient chest pain or chest discomfort caused by myocardial ischemia, exacerbated by physical exertion or stress.", keywords: ["angina", "chest pain", "ischemia"] },
  { code: "I21", name: "Acute Myocardial Infarction", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "Sudden blockage of a coronary artery (heart attack) leading to ischemia and cellular necrosis of myocardial tissue.", keywords: ["heart attack", "myocardial infarction", "stemi", "nstemi"] },
  { code: "I25", name: "Chronic Ischemic Heart Disease", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "Progressive chest discomfort or heart muscle damage caused by chronic, long-term narrowing of the coronary arteries.", keywords: ["coronary artery disease", "cad", "ischemic heart"] },
  { code: "I26", name: "Pulmonary Embolism", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "Obstruction of one or more pulmonary arteries by a blood clot traveling from deep veins, causing sudden dyspnea.", keywords: ["pulmonary embolism", "pe", "blood clot", "lung embolus"] },
  { code: "I42", name: "Cardiomyopathy", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "Nonspecific subacute or chronic disorder of heart muscle tissue, causing cardiac enlargement or contractility decay.", keywords: ["cardiomyopathy", "heart muscle", "dilated", "hypertrophic"] },
  { code: "I47", name: "Paroxysmal Tachycardia", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "Episodes of rapid heartbeats starting and stopping abruptly, originating in the sinus node or supraventricular pathways.", keywords: ["tachycardia", "svt", "paroxysmal", "palpitations"] },
  { code: "I48", name: "Atrial Fibrillation and Flutter", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "Rapid, irregular, and uncoordinated electrical activity of the atria, causing palpitation, fatigue, and stroke risk.", keywords: ["afib", "atrial fibrillation", "arrhythmia", "irregular heartbeat"] },
  { code: "I50", name: "Heart Failure", category: "Cardiovascular", subcategory: "Diseases of the circulatory system", description: "Inability of the heart to pump blood at a rate sufficient to meet metabolic demands, characterized by dyspnea.", keywords: ["heart failure", "chf", "congestive heart failure"] },
  // Respiratory (10)
  { code: "J00", name: "Acute Nasopharyngitis (Common Cold)", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Acute viral inflammation of the nasal cavity and pharyngeal mucosa, causing nose congestion, sneezing, and sore throat.", keywords: ["common cold", "rhinitis", "nasopharyngitis", "runny nose"] },
  { code: "J06", name: "Acute Upper Respiratory Infections", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Infections affecting multiple upper airway sites such as the nose, pharynx, or larynx; highly contagious and viral.", keywords: ["upper respiratory", "uri", "cold", "congestion"] },
  { code: "J15", name: "Bacterial Pneumonia", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Acute bacterial infection of the lung parenchyma, producing alveolar consolidation, high fever, and productive cough.", keywords: ["bacterial pneumonia", "lung infection", "consolidation", "fever"] },
  { code: "J18", name: "Pneumonia, Unspecified Organism", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Acute lung consolidation and fluid accumulation in alveoli, presenting with fever, dyspnea, and pleuritic chest pain.", keywords: ["pneumonia", "lung congestion", "cough", "infiltrates"] },
  { code: "J20", name: "Acute Bronchitis", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Self-limiting inflammation of the bronchial passages, presenting with cough, wheezing, and chest congestion.", keywords: ["bronchitis", "cough", "bronchial spasm"] },
  { code: "J30", name: "Allergic Rhinitis", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Inflammatory response of the nasal mucosa triggered by airborne allergens, yielding sneezing, itchiness, and rhinorrhea.", keywords: ["allergic rhinitis", "allergies", "hay fever", "sneezing"] },
  { code: "J40", name: "Bronchitis, Not Specified as Acute or Chronic", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Clinical diagnosis of bronchial airway inflammation without duration criteria or sputum chronicity defined.", keywords: ["bronchitis", "airway inflammation", "chest cold"] },
  { code: "J44", name: "Chronic Obstructive Pulmonary Disease", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Progressive, irreversible lung condition causing airflow limitation due to alveolar destruction and chronic airway remodeling.", keywords: ["copd", "emphysema", "chronic bronchitis"] },
  { code: "J45", name: "Asthma", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Chronic inflammatory airway disorder characterized by hyperresponsiveness and episodic, reversible bronchoconstriction.", keywords: ["asthma", "wheezing", "bronchospasm", "inhaler"] },
  { code: "J90", name: "Pleural Effusion, Not Elsewhere Classified", category: "Respiratory", subcategory: "Diseases of the respiratory system", description: "Abnormal accumulation of fluid within the pleural cavity, compressing adjacent lung tissue and restricting chest expansion.", keywords: ["pleural effusion", "fluid in lungs", "pleurisy", "thoracentesis"] },
  // Endocrine (8)
  { code: "E03", name: "Hypothyroidism", category: "Endocrine", subcategory: "Endocrine, nutritional and metabolic diseases", description: "Thyroid gland underactivity causing deficient thyroid hormone levels, slow metabolism, fatigue, and weight gain.", keywords: ["hypothyroidism", "thyroid", "low thyroid", "tsh"] },
  { code: "E04", name: "Other Nontoxic Goiter", category: "Endocrine", subcategory: "Endocrine, nutritional and metabolic diseases", description: "Enlargement of the thyroid gland without hyperthyroidism or malignant neoplastic changes.", keywords: ["goiter", "thyroid enlargement", "thyromegaly"] },
  { code: "E10", name: "Type 1 Diabetes Mellitus", category: "Endocrine", subcategory: "Endocrine, nutritional and metabolic diseases", description: "Autoimmune destruction of pancreatic beta cells leading to absolute insulin deficiency and lifelong insulin dependence.", keywords: ["type 1 diabetes", "t1dm", "insulin dependent"] },
  { code: "E11", name: "Type 2 Diabetes Mellitus", category: "Endocrine", subcategory: "Endocrine, nutritional and metabolic diseases", description: "Progressive metabolic disease featuring insulin resistance paired with relative insulin secretory deficiency, causing hyperglycemia.", keywords: ["type 2 diabetes", "t2dm", "hyperglycemia", "metabolic"] },
  { code: "E55", name: "Vitamin D Deficiency", category: "Endocrine", subcategory: "Endocrine, nutritional and metabolic diseases", description: "Insufficiency of calciferol causing osteoid mineralization defects, compromising calcium absorption.", keywords: ["vitamin d", "deficiency", "bone density"] },
  { code: "E66", name: "Obesity", category: "Endocrine", subcategory: "Endocrine, nutritional and metabolic diseases", description: "Excessive body lipid deposition resulting in body mass index exceeding thresholds, contributing to multiorgan pathology.", keywords: ["obesity", "overweight", "high bmi", "weight management"] },
  { code: "E78", name: "Disorders of Lipoprotein Metabolism / Hyperlipidemia", category: "Endocrine", subcategory: "Endocrine, nutritional and metabolic diseases", description: "Abnormal elevations in serum cholesterol, triglycerides, or LDL fractions, promoting accelerated atherosclerotic risk.", keywords: ["hyperlipidemia", "cholesterol", "triglycerides", "statins"] },
  { code: "E89", name: "Postprocedural Endocrine Disorders", category: "Endocrine", subcategory: "Endocrine, nutritional and metabolic diseases", description: "Hormonal deficits arising direct from surgical ablation, radiation injury, or drug-related endocrine suppression.", keywords: ["hormone deficit", "postsurgical", "iatrogenic endocrine"] },
  // Gastrointestinal (12)
  { code: "K21", name: "Gastro-Esophageal Reflux Disease (GERD)", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Reflux of acidic gastric contents into the distal esophagus, producing persistent heartburn and potential mucosal erosion.", keywords: ["gerd", "acid reflux", "heartburn", "ppi"] },
  { code: "K22", name: "Other Diseases of Esophagus / Esophageal Obstruction", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Mechanical or functional esophageal lumen narrowing, spasms, or structural webs impeding normal swallowing.", keywords: ["esophageal spasm", "dysphagia", "swallowing difficulty"] },
  { code: "K25", name: "Gastric Ulcer", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Erosion or circumscribed mucosal breakthrough inside the stomach wall exceeding muscularis mucosa boundary.", keywords: ["stomach ulcer", "gastric ulcer", "peptic ulcer"] },
  { code: "K27", name: "Peptic Ulcer, Site Unspecified", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Acid-induced digestive mucosal breakthrough of unspecified location, risking abdominal perforation or hemorrhage.", keywords: ["peptic ulcer", "acid erosion", "duodenal gastric"] },
  { code: "K29", name: "Gastritis and Duodenitis", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Inflammation of the defensive gastric mucosal lining, driven by chemical irritants, NSAIDs, or H. pylori.", keywords: ["gastritis", "duodenitis", "indigestion", "heartburn"] },
  { code: "K31", name: "Other Diseases of Stomach and Duodenum", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Includes functional stomach issues like gastric outlet delay, pyloric spasm or mucosal alterations.", keywords: ["gastroparesis", "pyloric spasm", "stomach issues"] },
  { code: "K35", name: "Acute Appendicitis", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Urgent bacterial-induced inflammation of the appendix, classically presenting with severe right lower quadrant pain.", keywords: ["appendicitis", "appendix", "abdominal pain", "rlq"] },
  { code: "K40", name: "Inguinal Hernia", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Protrusion of peritoneal sac contents into the inguinal canal, risking incarceration or strangulation.", keywords: ["hernia", "inguinal", "groin bulge"] },
  { code: "K52", name: "Other Noninfective Gastroenteritis and Colitis", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Irritant, drug, or food-allergic inflammatory reactions of the colon mucosal tissue without active infection.", keywords: ["colitis", "gastroenteritis", "food allergy"] },
  { code: "K58", name: "Irritable Bowel Syndrome (IBS)", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Functional gut disorder featuring chronic stomach pain, bloating, and changing stool frequencies or textures.", keywords: ["ibs", "colitis", "spastic colon", "bloating"] },
  { code: "K80", name: "Cholelithiasis", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Insoluble cholesterol or bilirubin stone formations inside the gallbladder, triggering epigastric acute pain.", keywords: ["gallstones", "gallbladder", "cholelithiasis", "colic"] },
  { code: "K85", name: "Acute Pancreatitis", category: "Gastrointestinal", subcategory: "Diseases of the digestive system", description: "Premature auto-activation of pancreatic digestive enzymes within tissues, leading to self-destruction.", keywords: ["pancreatitis", "pancreas inflammation", "amylase", "lipase"] },
  // Renal (8)
  { code: "N10", name: "Acute Pyelonephritis", category: "Renal", subcategory: "Diseases of the genitourinary system", description: "Acute bacterial parenchymal infection of the kidney, yielding high fevers, shaking chills, and flank tenderness.", keywords: ["pyelonephritis", "kidney infection", "fever", "flank pain"] },
  { code: "N12", name: "Tubulo-Interstitial Nephritis, Unspecified", category: "Renal", subcategory: "Diseases of the genitourinary system", description: "Chronic-leaning kidney tubule inflammation, compromising acid-base extraction and urine concentration.", keywords: ["nephritis", "renal tubules", "nephrology"] },
  { code: "N17", name: "Acute Kidney Injury", category: "Renal", subcategory: "Diseases of the genitourinary system", description: "Rapid, abrupt decline in kidney filtration functions over hours or days, raising serum creatinine.", keywords: ["aki", "renal failure", "creatinine bump", "oliguria"] },
  { code: "N18", name: "Chronic Kidney Disease", category: "Renal", subcategory: "Diseases of the genitourinary system", description: "Slow, irreversible loss of renal filtration systems, staged progressively by declining GFR levels.", keywords: ["ckd", "kidney failure", "nephrology", "dialysis"] },
  { code: "N20", name: "Calculus of Kidney and Ureter", category: "Renal", subcategory: "Diseases of the genitourinary system", description: "Crystalline calcium or oxalate aggregations in the urinary collector tract, evoking severe flank pain.", keywords: ["kidney stones", "urolithiasis", "nephrolithiasis"] },
  { code: "N30", name: "Cystitis", category: "Renal", subcategory: "Diseases of the genitourinary system", description: "Acute localized bacterial mucosal infection of the urinary bladder, presenting with dysuria.", keywords: ["cystitis", "urinary infection", "bladder", "dysuria"] },
  { code: "N34", name: "Urethritis and Urethral Syndrome", category: "Renal", subcategory: "Diseases of the genitourinary system", description: "Inflammation of the urethra, frequently coinfected with sexually transmitted pathogens, causing burning urination.", keywords: ["urethritis", "burning urine", "std check"] },
  { code: "N39", name: "Urinary Tract Infection", category: "Renal", subcategory: "Diseases of the genitourinary system", description: "Active bacterial proliferation in the genitourinary system with clinical symptoms of frequency and urgency.", keywords: ["uti", "urinary tract infection", "cystitis"] },
  // Infectious (10)
  { code: "A09", name: "Infectious Gastroenteritis and Colitis", category: "Infectious", subcategory: "Certain infectious and parasitic diseases", description: "Diarrheal outbreak with liquid stools and intestinal cramps, caused by bacterial or viral intestinal invasion.", keywords: ["gastroenteritis", "food poisoning", "diarrhea", "vomiting"] },
  { code: "A15", name: "Respiratory Tuberculosis", category: "Infectious", subcategory: "Certain infectious and parasitic diseases", description: "Chronic infectious mycobacterial disease of lung tissues, forming caseating granulomas and productive cough.", keywords: ["tuberculosis", "tb", "acid-fast bacilli", "lung infection"] },
  { code: "A37", name: "Whooping Cough", category: "Infectious", subcategory: "Certain infectious and parasitic diseases", description: "Highly infectious upper respiratory bacterial illness caused by Bordetella pertussis, showing paroxysmal whoop coughs.", keywords: ["whooping cough", "pertussis", "cough"] },
  { code: "A38", name: "Scarlet Fever", category: "Infectious", subcategory: "Certain infectious and parasitic diseases", description: "Streptococcal pharyngitis infection accompanied by systemic sandpaper-like reddish skin rashes.", keywords: ["scarlet fever", "strep rash", "sandpaper skin"] },
  { code: "A41", name: "Sepsis", category: "Infectious", subcategory: "Certain infectious and parasitic diseases", description: "Life-threatening multiorgan system crisis driven by dysregulated systemic host immune responses to infection.", keywords: ["sepsis", "septic shock", "bacteremia", "sofa"] },
  { code: "A46", name: "Erysipelas", category: "Infectious", subcategory: "Certain infectious and parasitic diseases", description: "Acute, well-demarcated superficial skin infection featuring prominent dermal lymphatic inflammation.", keywords: ["erysipelas", "skin infection", "rash", "cellulitis"] },
  { code: "B18", name: "Chronic Viral Hepatitis C", category: "Infectious", subcategory: "Certain infectious and parasitic diseases", description: "Slowly progressive viral hepatic destruction, increasing risks of cirrhosis or chronic liver cancer.", keywords: ["hepatitis c", "hcv", "liver disease"] },
  { code: "B20", name: "Human Immunodeficiency Virus (HIV) Disease", category: "Infectious", subcategory: "Certain infectious and parasitic diseases", description: "Acquired immune system failure from direct viral depletion of CD4 helper T lymphocytes.", keywords: ["hiv", "aids", "opportunistic infection"] },
  { code: "B34", name: "Viral Infection of Unspecified Site", category: "Infectious", subcategory: "Certain infectious and parasitic diseases", description: "Nonspecific viral clinical presentation, presenting with fatigue, low-grade fevers, and generalised body myalgias.", keywords: ["viral syndrome", "viral infection", "fever"] },
  { code: "U07", name: "COVID-19", category: "Infectious", subcategory: "Codes for special purposes", description: "Acute respiratory syndrome infection from coronavirus SARS-CoV-2, manifesting from asymptomatic to severe ARDS.", keywords: ["covid-19", "coronavirus", "sars-cov-2", "pandemic"] },
  // Hematology (6)
  { code: "D50", name: "Iron Deficiency Anemia", category: "Hematology", subcategory: "Diseases of the blood and blood-forming organs", description: "Microcytic hypochromic anemia caused by depletion of baseline iron stores available for hemoglobin synthesis.", keywords: ["iron deficiency", "anemia", "ferritin", "hemoglobin"] },
  { code: "D51", name: "Vitamin B12 Deficiency Anemia", category: "Hematology", subcategory: "Diseases of the blood and blood-forming organs", description: "Megaloblastic macrocytic anemia due to intrinsic factor deficit or absorption failure, causing neuropathy.", keywords: ["vitamin b12 deficiency", "pernicious anemia", "megaloblastic"] },
  { code: "D52", name: "Folate Deficiency Anemia", category: "Hematology", subcategory: "Diseases of the blood and blood-forming organs", description: "Megaloblastic macrocytic anemia resulting from dietary folate inadequacy or high biological demands.", keywords: ["folic acid", "folate deficit", "macrocytic anemia"] },
  { code: "D62", name: "Acute Posthemorrhagic Anemia", category: "Hematology", subcategory: "Diseases of the blood and blood-forming organs", description: "Rapid depletion of blood volume and hematocrit following a sudden acute inner or outer bleeding.", keywords: ["blood loss", "hemorrhage", "acute anemia", "bleeding"] },
  { code: "D64", name: "Anemia, Unspecified", category: "Hematology", subcategory: "Diseases of the blood and blood-forming organs", description: "Functional deficit of oxygen transport capacity, diagnosed by generally depressed hemoglobin levels.", keywords: ["low hemoglobin", "pale", "fatigue", "anemia"] },
  { code: "D68", name: "Other Coagulation Defects", category: "Hematology", subcategory: "Diseases of the blood and blood-forming organs", description: "Acquired or congenital clotting factor deficiencies, stalling normal coagulation cascades.", keywords: ["clotting issue", "coagulopathy", "bleeding", "hemophilia"] },
  // Rheumatology (8)
  { code: "M05", name: "Rheumatoid Arthritis with Rheumatoid Factor", category: "Rheumatology", subcategory: "Diseases of the musculoskeletal system", description: "Symmetric chronic autoimmune polyarthritis destruction of joint synovium, with high serum RF levels.", keywords: ["rheumatoid arthritis", "ra", "joints", "rheumatoid factor"] },
  { code: "M06", name: "Other Rheumatoid Arthritis", category: "Rheumatology", subcategory: "Diseases of the musculoskeletal system", description: "Autoimmune chronic symmetrical systemic joint arthritis presenting without serum RF antibody positivity.", keywords: ["seronegative ra", "joints", "rheumatism"] },
  { code: "M10", name: "Gout", category: "Rheumatology", subcategory: "Diseases of the musculoskeletal system", description: "Acute metabolic crystallization joint disease caused by monosodium urate deposits around great toe.", keywords: ["gout", "uric acid", "joint pain", "podagra"] },
  { code: "M15", name: "Polyosteoarthritis", category: "Rheumatology", subcategory: "Diseases of the musculoskeletal system", description: "Disseminated degenerative arthropathy affecting multiple weight-bearing joints and digital phalanges.", keywords: ["arthritis", "degenerative joint", "osteoarthritis"] },
  { code: "M19", name: "Osteoarthritis", category: "Rheumatology", subcategory: "Diseases of the musculoskeletal system", description: "Degenerative local cartilage breakdown of structural joints leading to joint narrowing and pain.", keywords: ["osteoarthritis", "oa", "wear and tear", "stiffness"] },
  { code: "M25", name: "Other Joint Disorder, Unspecified", category: "Rheumatology", subcategory: "Diseases of the musculoskeletal system", description: "Localized joint pain or tissue effusion that is not classified in degenerative or rheumatoid groups.", keywords: ["joint pain", "effusion", "arthralgia"] },
  { code: "M54", name: "Dorsalgia (Back Pain)", category: "Rheumatology", subcategory: "Diseases of the musculoskeletal system", description: "Generalized lumbar, thoracic, or cervical spine axial pain, requiring functional diagnostic care.", keywords: ["back pain", "sciatica", "lumbago", "muscle spasm"] },
  { code: "M79", name: "Fibromyalgia and Soft Tissue Pain", category: "Rheumatology", subcategory: "Diseases of the musculoskeletal system", description: "Idiopathic soft tissue pain syndrome, exhibiting widespread muscular tender points, fatigue, and brain fog.", keywords: ["fibromyalgia", "soft tissue pain", "chronic fatigue"] },
  // Neurology (8)
  { code: "G20", name: "Parkinson Disease", category: "Neurology", subcategory: "Diseases of the nervous system", description: "Progressive loss of dopamine neurons in substantia nigra causing resting tremors, bradykinesia, and rigid gait.", keywords: ["parkinsons", "tremor", "rigidity", "dopamine"] },
  { code: "G35", name: "Multiple Sclerosis", category: "Neurology", subcategory: "Diseases of the nervous system", description: "Demyelinating plaque lesions of central nervous system separated across space and active cycles.", keywords: ["multiple sclerosis", "ms", "plaques", "demyelination"] },
  { code: "G40", name: "Epilepsy and Recurrent Seizures", category: "Neurology", subcategory: "Diseases of the nervous system", description: "Enduring baseline cerebral hypersynchrony condition triggering repetitive convulsions or fits.", keywords: ["epilepsy", "seizures", "eeg", "convulsions"] },
  { code: "G43", name: "Migraine", category: "Neurology", subcategory: "Diseases of the nervous system", description: "Pulsating unilateral vascular primary headache syndrome, induced by trigeminovascular pathways.", keywords: ["migraine", "headache", "aura", "photophobia"] },
  { code: "G44", name: "Other Headache Syndromes", category: "Neurology", subcategory: "Diseases of the nervous system", description: "Tension, cluster, or trigeminal automatic headache headaches occurring outside common migraine forms.", keywords: ["tension headache", "cluster headache", "head pain"] },
  { code: "G50", name: "Diseases of Trigeminal Nerve", category: "Neurology", subcategory: "Diseases of the nervous system", description: "Severe sharp electric flash pain sensations (trigeminal neuralgia) in facial nerve dermatome branches.", keywords: ["trigeminal neuralgia", "facial pain", "nerve pain"] },
  { code: "G56", name: "Carpal Tunnel Syndrome", category: "Neurology", subcategory: "Diseases of the nervous system", description: "Mononeuropathy from compression of the median nerve at the wrist, producing classic thumb/finger numbness.", keywords: ["carpal tunnel", "median nerve", "hand numb"] },
  { code: "G61", name: "Inflammatory Polyneuropathy (Guillain-Barré)", category: "Neurology", subcategory: "Diseases of the nervous system", description: "Acute autoimmune demyelinating polyneuropathy causing progressive ascending flaccid paralysis.", keywords: ["guillain barre", "ascend paralysis", "gbs", "ascending weakness"] }
];

const CPT_DATA: CodingItem[] = [
  // Office Visits / Consultations (12)
  { code: "99202", name: "E/M Office Visit, New Patient, 15-29 Min", category: "Office Visits & Consultations", subcategory: "Office or Other Outpatient Services", description: "Evaluation and management of a new outpatient requiring a medically appropriate history/exam and straightforward decision-making.", keywords: ["office visit", "new patient", "eval", "primary care"] },
  { code: "99203", name: "E/M Office Visit, New Patient, 30-44 Min", category: "Office Visits & Consultations", subcategory: "Office or Other Outpatient Services", description: "E/M of a new outpatient with low complexity clinical decision making and basic review.", keywords: ["office visit", "new patient", "low complexity"] },
  { code: "99204", name: "E/M Office Visit, New Patient, 45-59 Min", category: "Office Visits & Consultations", subcategory: "Office or Other Outpatient Services", description: "E/M of a new outpatient with moderate complexity clinical decision making and therapy designs.", keywords: ["office visit", "new patient", "moderate complexity"] },
  { code: "99205", name: "E/M Office Visit, New Patient, 60-74 Min", category: "Office Visits & Consultations", subcategory: "Office or Other Outpatient Services", description: "E/M of a new outpatient with high complexity decision making, critical for complex symptoms.", keywords: ["office visit", "new patient", "high complexity"] },
  { code: "99212", name: "E/M Office Visit, Established Patient, 10-19 Min", category: "Office Visits & Consultations", subcategory: "Office or Other Outpatient Services", description: "E/M of an established outpatient, straightforward medical decision-making or short status update.", keywords: ["established", "straightforward", "followup"] },
  { code: "99213", name: "E/M Office Visit, Established Patient, 20-29 Min", category: "Office Visits & Consultations", subcategory: "Office or Other Outpatient Services", description: "E/M of an established outpatient, low complexity clinical decision making for stabilized conditions.", keywords: ["established", "low complexity", "followup"] },
  { code: "99214", name: "E/M Office Visit, Established Patient, 30-39 Min", category: "Office Visits & Consultations", subcategory: "Office or Other Outpatient Services", description: "E/M of an established outpatient, moderate medical decision-making for managing multiple chronic illnesses.", keywords: ["established", "moderate complexity", "chronic care", "followup"] },
  { code: "99215", name: "E/M Office Visit, Established Patient, 40-54 Min", category: "Office Visits & Consultations", subcategory: "Office or Other Outpatient Services", description: "E/M of an established outpatient, high medical decision-making for severe chronic worsening or acute crisis.", keywords: ["established", "high complexity", "urgent backup"] },
  { code: "99242", name: "Office Consultation, New/Established, 30 Min", category: "Office Visits & Consultations", subcategory: "Consultations", description: "Office or outpatient consultation for a patient referred by another provider, requiring straightforward decision making.", keywords: ["consult", "consultation", "expert refer"] },
  { code: "99243", name: "Office Consultation, New/Established, 40 Min", category: "Office Visits & Consultations", subcategory: "Consultations", description: "Office or outpatient consultation for a patient referred by another provider, requiring low complexity clinical investigation.", keywords: ["consult", "consultation", "expert refer"] },
  { code: "99244", name: "Office Consultation, New/Established, 45-59 Min", category: "Office Visits & Consultations", subcategory: "Consultations", description: "Office or outpatient consultation for a patient referred by another provider, requiring moderate complexity decision making.", keywords: ["consult", "consultation", "moderate consult"] },
  { code: "99245", name: "Office Consultation, New/Established, 60-74 Min", category: "Office Visits & Consultations", subcategory: "Consultations", description: "Office or outpatient consultation for a patient referred by another provider, requiring high complexity decision making.", keywords: ["consult", "consultation", "high consult"] },
  // Hospital Care (6)
  { code: "99221", name: "Initial Hospital Care, Low Complexity, Day 1", category: "Hospital Care", subcategory: "Hospital Inpatient Services", description: "Initial inpatient evaluation and management of a patient, requiring straightforward or low complexity medical decisions.", keywords: ["inpatient", "initial hospital", "low complexity"] },
  { code: "99222", name: "Initial Hospital Care, Moderate Complexity, Day 1", category: "Hospital Care", subcategory: "Hospital Inpatient Services", description: "Initial inpatient evaluation and management of a patient, requiring moderate complexity medical decisions on day one.", keywords: ["inpatient", "initial hospital", "moderate complexity"] },
  { code: "99223", name: "Initial Hospital Care, High Complexity, Day 1", category: "Hospital Care", subcategory: "Hospital Inpatient Services", description: "Initial inpatient evaluation and management of a patient, requiring high complexity medical decisions on day one.", keywords: ["inpatient", "initial hospital", "high complexity"] },
  { code: "99231", name: "Subsequent Hospital Care, Stable Patient, Daily", category: "Hospital Care", subcategory: "Hospital Inpatient Services", description: "Subsequent inpatient hospital visit for the evaluation and management of a stable patient, straightforward medical decision.", keywords: ["subsequent hospital", "daily rounds", "stable patient"] },
  { code: "99232", name: "Subsequent Hospital Care, Mildly Unstable, Daily", category: "Hospital Care", subcategory: "Hospital Inpatient Services", description: "Subsequent inpatient hospital visit for the evaluation of an unstable patient with mild worsening, moderate complexity.", keywords: ["subsequent hospital", "daily rounds", "unstable rounds"] },
  { code: "99233", name: "Subsequent Hospital Care, Severely Unstable, Daily", category: "Hospital Care", subcategory: "Hospital Inpatient Services", description: "Subsequent inpatient hospital visit for the evaluation and management of a severely unstable patient, high complexity.", keywords: ["subsequent hospital", "critical rounds", "severely unstable"] },
  // Diagnostic Tests & Labs (7)
  { code: "93000", name: "Electrocardiogram (ECG), Complete Service", category: "Diagnostic Tests & Labs", subcategory: "Cardiovascular Medicine", description: "Standard 12-lead electrocardiogram complete service, including tracing, interpretation, and official written report.", keywords: ["ecg", "ekg", "electrocardiogram"] },
  { code: "93005", name: "Electrocardiogram, Tracing Only", category: "Diagnostic Tests & Labs", subcategory: "Cardiovascular Medicine", description: "Standard 12-lead electrocardiogram tracing only, without interpretation or written report.", keywords: ["ecg trace", "ekg run"] },
  { code: "93010", name: "Electrocardiogram, Interpretation Only", category: "Diagnostic Tests & Labs", subcategory: "Cardiovascular Medicine", description: "Written report and clinical interpretation only of a standard 12-lead electrocardiogram, without performing tracing.", keywords: ["ecg read", "ekg report"] },
  { code: "80047", name: "Basic Metabolic Panel (BMP), Calcium-Ionized", category: "Diagnostic Tests & Labs", subcategory: "Pathology and Laboratory", description: "Blood chemistry panel performing measurements of ionized calcium, carbon dioxide, chloride, creatinine, glucose, sodium, potassium.", keywords: ["bmp", "metabolic panel", "laboratory"] },
  { code: "80053", name: "Comprehensive Metabolic Panel (CMP)", category: "Diagnostic Tests & Labs", subcategory: "Pathology and Laboratory", description: "Panel of 14 separate laboratory blood chemistry tests, analyzing renal function, hepatic enzymes, calcium, electrolytes, and glucose.", keywords: ["cmp", "comprehensive metabolic", "liver kidney panel"] },
  { code: "85025", name: "Complete Blood Count (CBC) with Automated Diff", category: "Diagnostic Tests & Labs", subcategory: "Pathology and Laboratory", description: "Laboratory testing of whole blood including white blood cell count with differential, red blood cell count, hemoglobin, platelets.", keywords: ["cbc", "blood count", "hematology"] },
  { code: "84403", name: "Troponin, Quantitative Assay", category: "Diagnostic Tests & Labs", subcategory: "Pathology and Laboratory", description: "Quantitative chemical immunoassay testing of cardiac troponin levels, key for evaluating acute coronary infarction.", keywords: ["troponin", "cardiac enzymes", "heart injury test"] },
  // Imaging (4)
  { code: "71045", name: "Chest X-Ray, Single View", category: "Imaging", subcategory: "Radiology / Diagnostic Imaging", description: "Diagnostic chest radiographic imaging, single view (usually posterior-anterior), to check lung field infiltrates or cardiac size.", keywords: ["cxr", "chest x-ray", "radiology", "lungs"] },
  { code: "71046", name: "Chest X-Ray, Two Views", category: "Imaging", subcategory: "Radiology / Diagnostic Imaging", description: "Chest radiography, minimum of two views (PA and lateral) for stereoscopic lung and coronary evaluation.", keywords: ["cxr lateral", "chest x-ray dual"] },
  { code: "74177", name: "CT Abdomen and Pelvis, With Contrast", category: "Imaging", subcategory: "Radiology / Diagnostic Performing", description: "Computed tomography (CT) scan of the abdomen and pelvis, sequentially with administration of intravenous contrast material.", keywords: ["ct scan", "abdominal ct", "contrast test"] },
  { code: "74178", name: "CT Abdomen and Pelvis, Without/With Contrast", category: "Imaging", subcategory: "Radiology / Diagnostic Performing", description: "Computed tomography (CT) scan of the abdomen and pelvis, performed without contrast followed by with contrast series.", keywords: ["ct dual", "abdominal pelvic ct"] },
  // Endoscopic Procedures (3)
  { code: "43235", name: "Esophagogastroduodenoscopy (EGD), Diagnostic", category: "Endoscopic Procedures", subcategory: "Gastrointestinal Endoscopy", description: "Upper gastrointestinal endoscopy, diagnostic, including collection of specimens by brushing or washing when performed.", keywords: ["egd", "upper endoscopy", "stomach scope"] },
  { code: "45378", name: "Colonoscopy, Flexible, Diagnostic", category: "Endoscopic Procedures", subcategory: "Gastrointestinal Colonoscopy", description: "Flexible colonoscopy of the entire large bowel, diagnostic, including collection of specimen by brushing or washing.", keywords: ["colonoscopy", "bowel scope", "screening scope"] },
  { code: "31622", name: "Bronchoscopy, Flexible, Diagnostic", category: "Endoscopic Procedures", subcategory: "Pulmonary Bronchoscopy", description: "Flexible bronchoscopy, diagnostic, including cell washings or brushings of bronchial branches.", keywords: ["bronchoscopy", "lung scope", "throat scope"] },
  // Cardiac Procedures (1)
  { code: "93458", name: "Left Heart Catheterization (Cardiac Cath)", category: "Cardiac Procedures", subcategory: "Cardiovascular Invasive", description: "Left heart catheterization including coronary artery angiography and intraprocedural hemodynamics with contrast injections.", keywords: ["cardiac cath", "coronary angiogram", "heart catheter"] },
  // Injections & Infusions (2)
  { code: "96372", name: "Therapeutic/Prophylactic Subcutaneous or IM Injection", category: "Injections & Infusions", subcategory: "Medicine Hydration Injections", description: "Therapeutic subcutaneous or intramuscular drug injection administered under direct clinical supervision.", keywords: ["im injection", "sq shot", "clinical syringe"] },
  { code: "96374", name: "Therapeutic/Prophylactic Intravenous Push Injection", category: "Injections & Infusions", subcategory: "Medicine Hydration Injections", description: "Therapeutic intravenous push drug injection, single dynamic substance, directly administered by licensed clinician.", keywords: ["iv push", "intravenous injection", "active shot"] }
];

const HCPCS_DATA: CodingItem[] = [
  // Medical Supplies (6)
  { code: "A4206", name: "Disposable Syringe, 1 cc or Smaller", category: "Medical Supplies", subcategory: "Supplies and Devices", description: "Disposable syringe, with or without needle, sterile, capacity of 1 cc or smaller, each.", keywords: ["syringe", "insulin syringe", "needle"] },
  { code: "A4207", name: "Disposable Syringe, 2 cc", category: "Medical Supplies", subcategory: "Supplies and Devices", description: "Disposable syringe, sterile, capacity of 2 cc, each, for clinical injection use.", keywords: ["syringe", "injection syringe"] },
  { code: "A4212", name: "Non-Coring Needle, Port-a-Cath", category: "Medical Supplies", subcategory: "Supplies and Devices", description: "Non-coring needle, Hubers, for accessing implanted subcutaneous vascular ports.", keywords: ["huber needle", "port catheter", "oncology connect"] },
  { code: "A4250", name: "Urine Glucose Test Strips", category: "Medical Supplies", subcategory: "Supplies and Devices", description: "Reagent strips for quantitative testing of glucose in urine, per box of 100.", keywords: ["urine test", "glucose strips", "diabetic supplies"] },
  { code: "A4253", name: "Blood Glucose Test Strips, Box of 50", category: "Medical Supplies", subcategory: "Supplies and Devices", description: "Reagent test strips for home glucose meters to monitor diabetic blood sugar, 50 per pack.", keywords: ["test strips", "blood sugar check"] },
  { code: "A4259", name: "Disposable Blood Lancets, Box of 100", category: "Medical Supplies", subcategory: "Supplies and Devices", description: "Sterile disposable fingerstick lancets, for capillary blood draw; 100 per box.", keywords: ["lancets", "finger stick", "blood draw"] },
  // Durable Medical Equipment (4)
  { code: "E0100", name: "Cane, Adjustable/Fixed, With Tip", category: "Durable Medical Equipment", subcategory: "Durable Medical Equipment (DME)", description: "Cane, adjustable height or fixed, made of wood or metal, complete with rubber tip.", keywords: ["cane", "mobility cane", "walking stick"] },
  { code: "E0143", name: "Folding Wheeled Walker, Adjustable", category: "Durable Medical Equipment", subcategory: "Durable Medical Equipment (DME)", description: "Folding walker, adjustable height, with front wheels, lightweight aluminum framing to assist ambulation.", keywords: ["walker", "wheeled walker", "mobility aid"] },
  { code: "E0260", name: "Hospital Bed, Semi-Electric", category: "Durable Medical Equipment", subcategory: "Durable Medical Equipment (DME)", description: "Semi-electric hospital bed, with head and foot adjustments and mattress, home care grade.", keywords: ["hospital bed", "electric bed", "patient bed"] },
  { code: "E1399", name: "Durable Medical Equipment, Miscellaneous", category: "Durable Medical Equipment", subcategory: "Durable Medical Equipment (DME)", description: "Durable medical equipment, unspecified or miscellaneous, requiring physician prescription and justification.", keywords: ["custom dme", "unspecified medical"] },
  // Injectable Medications (6)
  { code: "J1100", name: "Injection, Dexamethasone Sodium Phosphate, 1 mg", category: "Injectable Medications", subcategory: "Drugs Administered", description: "Anti-inflammatory corticosteroid injection, dexamethasone sodium phosphate; per 1 mg dose unit.", keywords: ["dexamethasone", "decadron", "steroid injection"] },
  { code: "J2001", name: "Injection, Lidocaine HCl, Up to 10 mg", category: "Injectable Medications", subcategory: "Drugs Administered", description: "Local anesthetic injection, lidocaine hydrochloride, preservative free; up to 10 mg.", keywords: ["lidocaine", "numbing block", "anesthetic"] },
  { code: "J2270", name: "Injection, Morphine Sulfate, Up to 10 mg", category: "Injectable Medications", subcategory: "Drugs Administered", description: "Analgesic narcotic injection, morphine sulfate formulation, up to 10 mg for chronic or severe acute pain controls.", keywords: ["morphine", "analgesic", "narcotic", "pain control"] },
  { code: "J2405", name: "Injection, Ondansetron HCl, Per 1 mg", category: "Injectable Medications", subcategory: "Drugs Administered", description: "Antiemetic injection, ondansetron hydrochloride, for prevention of severe nausea or post-chemotherapy emesis; per 1 mg.", keywords: ["zofran", "ondansetron", "nausea shot"] },
  { code: "J3420", name: "Injection, Vitamin B-12, Up to 1000 mcg", category: "Injectable Medications", subcategory: "Drugs Administered", description: "Injection formulation of cyanocobalamin (Vitamin B-12) for treatment of macrocytic megaloblastic anemia; up to 1000 mcg.", keywords: ["b12 shot", "cyanocobalamin"] },
  { code: "J3490", name: "Unclassified Drugs, Injectable", category: "Injectable Medications", subcategory: "Drugs Administered", description: "Unclassified or custom injectable medication, requiring standard clinical verification and dosing calculations.", keywords: ["unclassified injection", "special drug"] },
  // Ambulance Services (4)
  { code: "A0425", name: "Ambulance Ground Mileage, Per Mile", category: "Ambulance Services", subcategory: "Ambulance and Transport Services", description: "Ground ambulance transport mileage, per mile, standard flat billing factor.", keywords: ["ambulance miles", "transport cost"] },
  { code: "A0427", name: "Ambulance Service, ALS Emergency Transport", category: "Ambulance Services", subcategory: "Ambulance and Transport Services", description: "Advanced Life Support (ALS) ground ambulance transport service, including paramedics and airway rescue support.", keywords: ["ambulance ALS", "emergency paramedic"] },
  { code: "A0429", name: "Ambulance Service, BLS Emergency Transport", category: "Ambulance Services", subcategory: "Ambulance and Transport Services", description: "Basic Life Support (BLS) ground ambulance transport, emergency, with emergency medical technicians.", keywords: ["ambulance BLS", "emergency rescue"] },
  { code: "A0430", name: "Ambulance Service, Air Helicopter Transport", category: "Ambulance Services", subcategory: "Ambulance and Transport Services", description: "Rotor wing, emergency air ambulance transport, with specialized acute care flights nursing.", keywords: ["air ambulance", "chopper rescue", "critical transport"] },
  // Oxygen & Respiratory (2)
  { code: "E0424", name: "Stationary Gaseous Oxygen System", category: "Oxygen & Respiratory", subcategory: "Oxygen and Respiratory Equipment", description: "Stationary gaseous oxygen system, rental, including regulator, flowmeter, humidifier and nebulizer.", keywords: ["stationary oxygen", "concentrator", "copd support"] },
  { code: "E0431", name: "Portable Gaseous Oxygen System", category: "Oxygen & Respiratory", subcategory: "Oxygen and Respiratory Equipment", description: "Portable gaseous oxygen system, including cylinder, regulator, and carrying bag for patient travel.", keywords: ["portable oxygen", "oxygen cylinder"] }
];

// Localized strings
const L10N = {
  en: {
    medicalCoding: "Medical Coding (ICD-10, CPT, HCPCS)",
    searchPlaceholder: "Search by Code, Name, Category, Description or Keywords...",
    recentSearches: "Recent Searches",
    noRecent: "No recent searches",
    resultsFound: "results found",
    noResults: "No results found matching your criteria",
    copyCode: "Copy Code",
    details: "Details",
    close: "Close",
    category: "Category",
    subcategory: "Subcategory",
    description: "Description",
    keywords: "Keywords",
    clear: "Clear",
    systemicTitle: "ICDSS Medical Coding",
    systemicSubtitle: "Internal medicine codification companion for standard diagnostic & procedural entries"
  },
  ar: {
    medicalCoding: "الترميز الطبي (ICD-10, CPT, HCPCS)",
    searchPlaceholder: "ابحث عن طريق الرمز، الاسم، الفئة، الوصف أو الكلمات المفتاحية...",
    recentSearches: "عمليات البحث الأخيرة",
    noRecent: "لا توجد عمليات بحث أخيرة",
    resultsFound: "نتائج تم العثور عليها",
    noResults: "لم يتم العثور على نتائج تطابق بحثك",
    copyCode: "نسخ الرمز",
    details: "التفاصيل",
    close: "إغلاق",
    category: "الفئة",
    subcategory: "الفئة الفرعية",
    description: "الوصف",
    keywords: "الكلمات المفتاحية",
    clear: "مسح",
    systemicTitle: "منصة الترميز الطبي ICDSS",
    systemicSubtitle: "المساعد الطبي لترميز الحالات الإكلينيكية والإجراءات الطبية"
  }
};

const getCategoryBadge = (category: string, code: string) => {
  const c = category.toLowerCase();
  
  if (c.includes('cardio')) {
    return { Icon: Heart, bg: 'bg-red-50 text-red-700 border-red-200' };
  }
  if (c.includes('respiratory') || c.includes('pulmonology')) {
    return { Icon: Wind, bg: 'bg-blue-50 text-blue-700 border-blue-200' };
  }
  if (c.includes('endocrine') || c.includes('metabolic')) {
    return { Icon: Activity, bg: 'bg-purple-50 text-purple-700 border-purple-200' };
  }
  if (c.includes('gastrointestinal') || c.includes('digestive')) {
    return { Icon: Utensils, bg: 'bg-amber-50 text-amber-700 border-amber-200' };
  }
  if (c.includes('musculoskeletal') || c.includes('joints') || c.includes('rheumatology')) {
    return { Icon: Bone, bg: 'bg-orange-50 text-orange-700 border-orange-200' };
  }
  if (c.includes('neurological') || c.includes('nervous') || c.includes('neurology')) {
    return { Icon: Brain, bg: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
  }
  if (c.includes('mental') || c.includes('behavioral')) {
    return { Icon: Smile, bg: 'bg-pink-50 text-pink-700 border-pink-200' };
  }
  if (c.includes('infectious') || c.includes('parasitic') || c.includes('special purposes')) {
    return { Icon: AlertTriangle, bg: 'bg-red-50 text-red-700 border-red-200' };
  }
  if (c.includes('renal') || c.includes('genitourinary')) {
    return { Icon: Droplets, bg: 'bg-cyan-50 text-cyan-700 border-cyan-200' };
  }
  if (c.includes('hematology') || c.includes('blood')) {
    return { Icon: Droplets, bg: 'bg-rose-50 text-rose-700 border-rose-200' };
  }

  // CPT Category Match
  if (c.includes('office') || c.includes('consult')) {
    return { Icon: Calendar, bg: 'bg-teal-50 text-teal-700 border-teal-200' };
  }
  if (c.includes('hospital')) {
    return { Icon: Building, bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  if (c.includes('diagnostic') || c.includes('lab') || c.includes('pathology')) {
    return { Icon: FlaskConical, bg: 'bg-yellow-50 text-yellow-700 border-yellow-200' };
  }
  if (c.includes('imaging') || c.includes('radiology')) {
    return { Icon: Scan, bg: 'bg-sky-50 text-sky-700 border-sky-200' };
  }
  if (c.includes('endoscopic') || c.includes('endoscopy')) {
    return { Icon: Eye, bg: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
  }
  if (c.includes('cardiac')) {
    return { Icon: Heart, bg: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
  if (c.includes('injections') || c.includes('infusions')) {
    return { Icon: Syringe, bg: 'bg-purple-50 text-purple-700 border-purple-200' };
  }

  // HCPCS Category Match
  if (c.includes('supplies')) {
    return { Icon: Package, bg: 'bg-stone-50 text-stone-700 border-stone-200' };
  }
  if (c.includes('equipment') || c.includes('dme')) {
    return { Icon: Truck, bg: 'bg-amber-50 text-amber-700 border-amber-200' };
  }
  if (c.includes('medicat') || c.includes('drugs') || c.includes('injectable')) {
    return { Icon: Pill, bg: 'bg-orange-50 text-orange-700 border-orange-200' };
  }
  if (c.includes('ambulance') || c.includes('transport') || c.includes('services')) {
    return { Icon: Ambulance, bg: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
  if (c.includes('oxygen') || c.includes('respiratory')) {
    return { Icon: Wind, bg: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
  }

  // Fallbacks
  if (/^\d{5}$/.test(code)) {
    return { Icon: Stethoscope, bg: 'bg-blue-50 text-blue-700 border-blue-200' };
  }
  if (/^[A-Z]\d{4}$/.test(code)) {
    return { Icon: Package, bg: 'bg-teal-50 text-teal-700 border-teal-200' };
  }

  return { Icon: Info, bg: 'bg-slate-50 text-slate-705 border-slate-200' };
};

const getCodeColor = (code: string) => {
  if (/^\d{5}$/.test(code)) return 'text-[#2563eb]'; // CPT Blue
  if (/^[A-Z]\d{4}$/.test(code)) return 'text-[#d97706]'; // HCPCS Amber
  return 'text-[#1a6b6b]'; // ICD-10 Teal
};

// Sidebar Category lists with corresponding lucide icons
const ICD10_CATEGORIES = [
  { name: "Cardiovascular", icon: Heart },
  { name: "Respiratory", icon: Wind },
  { name: "Endocrine", icon: Activity },
  { name: "Gastrointestinal", icon: Utensils },
  { name: "Renal", icon: Droplets },
  { name: "Infectious", icon: AlertTriangle },
  { name: "Hematology", icon: Droplets },
  { name: "Rheumatology", icon: Bone },
  { name: "Neurology", icon: Brain }
];

const CPT_CATEGORIES = [
  { name: "Office Visits & Consultations", icon: Calendar },
  { name: "Hospital Care", icon: Building },
  { name: "Diagnostic Tests & Labs", icon: FlaskConical },
  { name: "Imaging", icon: Scan },
  { name: "Endoscopic Procedures", icon: Eye },
  { name: "Cardiac Procedures", icon: Heart },
  { name: "Injections & Infusions", icon: Syringe }
];

const HCPCS_CATEGORIES = [
  { name: "Medical Supplies", icon: Package },
  { name: "Durable Medical Equipment", icon: Truck },
  { name: "Injectable Medications", icon: Pill },
  { name: "Ambulance Services", icon: Ambulance },
  { name: "Oxygen & Respiratory", icon: Wind }
];

export default function MedicalCoding({ t, language = 'en' }: { t: any; language?: 'en' | 'ar' }) {
  const isRTL = language === 'ar';
  const l10n = L10N[language] || L10N.en;

  const [activeTab, setActiveTab] = useState<'icd10' | 'cpt' | 'hcpcs'>(() => {
    const localTab = localStorage.getItem('icdss_coding_tab');
    if (localTab === 'cpt' || localTab === 'hcpcs') return localTab;
    return 'icd10';
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const local = localStorage.getItem('icdss_recent_searches');
    return local ? JSON.parse(local) : [];
  });

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [focusedSuggestionIndex, setFocusedSuggestionIndex] = useState(-1);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [selectedItem, setSelectedItem] = useState<CodingItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    const local = localStorage.getItem('icdss_favorites');
    try {
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  });

  // Sync favorites
  useEffect(() => {
    localStorage.setItem('icdss_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Reset category on tab switch
  useEffect(() => {
    setSelectedCategory(null);
  }, [activeTab]);

  const toggleFavorite = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => {
      const isFav = prev.includes(code);
      if (isFav) {
        setToastMessage(isRTL ? "تمت إزالة الكود من المفضلة" : "Code removed from favorites");
        return prev.filter(c => c !== code);
      } else {
        setToastMessage(isRTL ? "تمت إضافة الكود للمفضلة" : "Code added to favorites");
        return [...prev, code];
      }
    });
  };

  useEffect(() => {
    localStorage.setItem('icdss_coding_tab', activeTab);
    setFocusedSuggestionIndex(-1);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('icdss_recent_searches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const currentDataset = useMemo(() => {
    switch (activeTab) {
      case 'cpt': return CPT_DATA;
      case 'hcpcs': return HCPCS_DATA;
      case 'icd10':
      default: return ICD10_DATA;
    }
  }, [activeTab]);

  const filteredDataset = useMemo(() => {
    let dataset = currentDataset;
    if (showOnlyFavorites) {
      dataset = dataset.filter(item => favorites.includes(item.code));
    }
    if (selectedCategory) {
      dataset = dataset.filter(item => item.category.toLowerCase() === selectedCategory.toLowerCase());
    }
    const q = searchQuery.toLowerCase().trim();
    if (!q) return dataset;

    return dataset.filter(item => {
      return (
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.subcategory.toLowerCase().includes(q) ||
        item.keywords.some(kw => kw.toLowerCase().includes(q))
      );
    });
  }, [currentDataset, searchQuery, selectedCategory, showOnlyFavorites, favorites]);

  const autocompleteSuggestions = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    return currentDataset
      .filter(item => item.code.toLowerCase().startsWith(q) || item.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [currentDataset, searchQuery]);

  // Click outside suggestions
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(e.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || autocompleteSuggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedSuggestionIndex(prev => prev === autocompleteSuggestions.length - 1 ? 0 : prev + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedSuggestionIndex(prev => prev <= 0 ? autocompleteSuggestions.length - 1 : prev - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (focusedSuggestionIndex >= 0 && focusedSuggestionIndex < autocompleteSuggestions.length) {
        handleSelectSuggestion(autocompleteSuggestions[focusedSuggestionIndex]);
      } else {
        commitSearch(searchQuery);
        setShowSuggestions(false);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setFocusedSuggestionIndex(-1);
    }
  };

  const commitSearch = (queryStr: string) => {
    const trimmed = queryStr.trim();
    if (!trimmed) return;
    setRecentSearches(prev => {
      const filtered = prev.filter(s => s.toLowerCase() !== trimmed.toLowerCase());
      return [trimmed, ...filtered].slice(0, 5);
    });
  };

  const handleSelectSuggestion = (item: CodingItem) => {
    setSearchQuery(item.code);
    commitSearch(item.code);
    setShowSuggestions(false);
    setFocusedSuggestionIndex(-1);
    setSelectedItem(item);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowSuggestions(true);
    setFocusedSuggestionIndex(-1);
  };

  const handleRecentClick = (term: string) => {
    setSearchQuery(term);
    commitSearch(term);
    setShowSuggestions(false);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setShowSuggestions(false);
    setFocusedSuggestionIndex(-1);
  };

  const handleCopyCode = async (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setToastMessage(isRTL ? "تم نسخ الرمز إلى الحافظة" : "Code copied to clipboard");
    } catch {
      setToastMessage(isRTL ? "فشل نسخ الرمز" : "Failed to copy code");
    }
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query || !query.trim()) return <span>{text}</span>;
    const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <mark key={i} className="bg-[#b8e0e0] text-slate-900 rounded-sm px-0.5 font-semibold">
              {part}
            </mark>
          ) : part
        )}
      </>
    );
  };

  const activeCategories = useMemo(() => {
    switch (activeTab) {
      case 'cpt': return CPT_CATEGORIES;
      case 'hcpcs': return HCPCS_CATEGORIES;
      case 'icd10':
      default: return ICD10_CATEGORIES;
    }
  }, [activeTab]);

  return (
    <div id="medical-coding-module" className="flex flex-col lg:flex-row min-h-[calc(110vh-100px)] bg-[#f1f5f9] select-none text-[#1e293b]">
      
      {/* 1. MODULE SUB-SIDEBAR */}
      <div id="coding-scheme-sidebar" className="w-full lg:w-64 bg-white border-b lg:border-b-0 ltr:lg:border-r rtl:lg:border-l border-slate-200 p-4 flex flex-col gap-1 shrink-0">
        <div id="sidebar-header-label" className="hidden lg:block mb-4 px-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1a6b6b]">Coding Schemes</p>
          <p className="text-[11px] text-[#475569] mt-1">Select structured dictionary</p>
        </div>

        {/* Tab Buttons & Clickable Categories */}
        <div id="tab-controls-container" className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          
          {/* ICD-10 Tab Group */}
          <div className="flex-1 lg:flex-initial flex flex-col">
            <button
              id="tab-icd10-btn"
              onClick={() => { setActiveTab('icd10'); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm whitespace-nowrap cursor-pointer w-full ${
                activeTab === 'icd10'
                  ? 'bg-[#1a6b6b] text-white shadow-sm font-semibold'
                  : 'text-[#475569] hover:bg-slate-50'
              }`}
            >
              <FileCode className={`w-4 h-4 ${activeTab === 'icd10' ? "text-teal-600" : "text-slate-400"}`} />
              <span>ICD-10-CM</span>
              <span className="ltr:ml-auto rtl:mr-auto text-[10px] bg-slate-100 text-slate-500 rounded-lg px-2 py-0.5 group-hover:bg-teal-50">
                {ICD10_DATA.length}
              </span>
            </button>
            {activeTab === 'icd10' && (
              <div id="icd10-subcategories" className="hidden lg:flex flex-col gap-1 pl-4 pr-1 py-1.5 mt-1 border-l-2 border-[#1a6b6b]/30">
                {ICD10_CATEGORIES.map(cat => {
                  const Icon = cat.icon;
                  const isActive = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCategory(isActive ? null : cat.name)}
                      className={`text-sm px-3 py-1.5 rounded-lg hover:bg-teal-50 cursor-pointer flex items-center gap-2 transition-all text-left w-full ${
                        isActive ? 'bg-teal-100 text-teal-700 font-medium' : 'text-slate-600'
                      }`}
                    >
                      <Icon size={14} className={isActive ? 'text-teal-700' : 'text-slate-450'} />
                      <span className="truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* CPT Tab Group */}
          <div className="flex-1 lg:flex-initial flex flex-col">
            <button
              id="tab-cpt-btn"
              onClick={() => { setActiveTab('cpt'); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm whitespace-nowrap cursor-pointer w-full ${
                activeTab === 'cpt'
                  ? 'bg-[#1a6b6b] text-white shadow-sm font-semibold'
                  : 'text-[#475569] hover:bg-slate-50'
              }`}
            >
              <Activity className={`w-4 h-4 ${activeTab === 'cpt' ? "text-teal-600" : "text-slate-400"}`} />
              <span>CPT Procedures</span>
              <span className="ltr:ml-auto rtl:mr-auto text-[10px] bg-slate-100 text-slate-500 rounded-lg px-2 py-0.5">
                {CPT_DATA.length}
              </span>
            </button>
            {activeTab === 'cpt' && (
              <div id="cpt-subcategories" className="hidden lg:flex flex-col gap-1 pl-4 pr-1 py-1.5 mt-1 border-l-2 border-[#1a6b6b]/30">
                {CPT_CATEGORIES.map(cat => {
                  const Icon = cat.icon;
                  const isActive = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCategory(isActive ? null : cat.name)}
                      className={`text-sm px-3 py-1.5 rounded-lg hover:bg-teal-50 cursor-pointer flex items-center gap-2 transition-all text-left w-full ${
                        isActive ? 'bg-teal-100 text-teal-700 font-medium' : 'text-slate-600'
                      }`}
                    >
                      <Icon size={14} className={isActive ? 'text-teal-700' : 'text-slate-450'} />
                      <span className="truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* HCPCS Tab Group */}
          <div className="flex-1 lg:flex-initial flex flex-col">
            <button
              id="tab-hcpcs-btn"
              onClick={() => { setActiveTab('hcpcs'); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm whitespace-nowrap cursor-pointer w-full ${
                activeTab === 'hcpcs'
                  ? 'bg-[#1a6b6b] text-white shadow-sm font-semibold'
                  : 'text-[#475569] hover:bg-slate-50'
              }`}
            >
              <Package className={`w-4 h-4 ${activeTab === 'hcpcs' ? "text-teal-600" : "text-slate-400"}`} />
              <span>HCPCS Supplies</span>
              <span className="ltr:ml-auto rtl:mr-auto text-[10px] bg-slate-100 text-slate-500 rounded-lg px-2 py-0.5">
                {HCPCS_DATA.length}
              </span>
            </button>
            {activeTab === 'hcpcs' && (
              <div id="hcpcs-subcategories" className="hidden lg:flex flex-col gap-1 pl-4 pr-1 py-1.5 mt-1 border-l-2 border-[#1a6b6b]/30">
                {HCPCS_CATEGORIES.map(cat => {
                  const Icon = cat.icon;
                  const isActive = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCategory(isActive ? null : cat.name)}
                      className={`text-sm px-3 py-1.5 rounded-lg hover:bg-teal-50 cursor-pointer flex items-center gap-2 transition-all text-left w-full ${
                        isActive ? 'bg-teal-100 text-teal-700 font-medium' : 'text-slate-600'
                      }`}
                    >
                      <Icon size={14} className={isActive ? 'text-teal-700' : 'text-slate-450'} />
                      <span className="truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        <div className="text-xs text-slate-400 mt-2 text-center">
          137 Code Standards Guide
        </div>

        {/* Sidebar Info Panel */}
        <div id="sidebar-standard-guide" className="hidden lg:block mt-auto p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2 mb-1.5 text-[#1a6b6b]">
            <BookOpen size={14} />
            <span className="text-xs font-semibold">Standard Guide</span>
          </div>
          <p className="text-[11px] text-[#475569] leading-relaxed">
            Click any code card to open billing details, subcategory specs, and full disease references.
          </p>
        </div>
      </div>

      {/* 2. MAIN CODING PLATFORM */}
      <div id="main-coding-content" className="flex-1 p-6 flex flex-col gap-6 max-h-[calc(100vh-120px)] overflow-y-auto">
        
        {/* Page Description Header with size matching 2xl font-bold */}
        <div id="pricing-module-header" className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 id="page-main-title" className="text-2xl font-bold text-[#1a6b6b] flex items-center gap-2">
              {l10n.systemicTitle}
            </h2>
            <p className="text-xs text-[#475569] mt-1 leading-relaxed">
              {l10n.systemicSubtitle}
            </p>
          </div>
          <button
            type="button"
            id="favorites-badge-container"
            onClick={() => setShowOnlyFavorites(prev => !prev)}
            title={showOnlyFavorites ? (isRTL ? "عرض جميع الأكواد" : "Show all codes") : (isRTL ? "عرض المفضلة فقط" : "Show favorites")}
            className={`flex items-center gap-2 border rounded-xl px-4 py-2 shrink-0 self-start sm:self-auto cursor-pointer transition-all ${
              showOnlyFavorites
                ? 'bg-teal-100 border-teal-200 text-teal-700 font-bold shadow-sm'
                : 'bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <Star size={16} className={showOnlyFavorites || favorites.length > 0 ? "fill-teal-500 text-teal-500" : "text-slate-300"} />
            <span className="text-xs font-bold">
              {favorites.length} {isRTL ? "المفضلة" : "Favorites"} {showOnlyFavorites && (isRTL ? "(نشط)" : "(Filtered)")}
            </span>
          </button>
        </div>

        {/* Categories Horizontal Carousel Filter for Mobile View */}
        <div id="mobile-categories-filter" className="flex lg:hidden flex-col gap-1.5 bg-white p-3 rounded-xl border border-slate-150">
          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Filter by Category</span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`text-xs px-3 py-2 rounded-lg whitespace-nowrap cursor-pointer transition-all ${
                selectedCategory === null 
                  ? 'bg-teal-150 text-[#1a6b6b] font-bold border border-teal-200' 
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
              }`}
            >
              All Categories
            </button>
            {activeCategories.map(cat => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  onClick={() => setSelectedCategory(isActive ? null : cat.name)}
                  className={`text-xs px-3 py-2 rounded-lg whitespace-nowrap cursor-pointer flex items-center gap-1.5 transition-all ${
                    isActive 
                      ? 'bg-teal-100 text-teal-700 font-bold border border-teal-200' 
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={12} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top Search bar Section */}
        <div id="search-section-wrapper" className="flex flex-col gap-3">
          <form id="search-form-control" onSubmit={(e) => e.preventDefault()} className="relative w-full">
            <div className="relative">
              <Search className="absolute ltr:left-4 rtl:right-4 top-1/2 -translate-y-1/2 text-[#1a6b6b] z-10" size={18} />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  if (searchQuery.trim().length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                placeholder={l10n.searchPlaceholder}
                className="w-full ltr:pl-11 rtl:pr-11 ltr:pr-10 rtl:pl-10 py-3.5 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#2d8f8f] focus:ring-1 focus:ring-[#2d8f8f] outline-none text-sm font-medium rounded-xl transition-all shadow-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute ltr:right-4 rtl:left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Suggestions & Autocomplete Dropdown */}
            <AnimatePresence>
              {showSuggestions && autocompleteSuggestions.length > 0 && (
                <motion.div
                  ref={suggestionsRef}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 shadow-xl rounded-xl z-50 overflow-hidden"
                >
                  <div className="p-2 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#1a6b6b]">Autocomplete Suggestions</span>
                    <span className="text-[9px] text-slate-400">Press ENTER or click to select</span>
                  </div>
                  <ul className="max-h-60 overflow-y-auto">
                    {autocompleteSuggestions.map((item, idx) => {
                      const isFocused = idx === focusedSuggestionIndex;
                      return (
                        <li key={item.code}>
                          <button
                            type="button"
                            onClick={() => handleSelectSuggestion(item)}
                            className={`w-full text-left ltr:text-left rtl:text-right px-4 py-2.5 flex items-center gap-3 transition-colors ${
                              isFocused ? 'bg-slate-100 text-[#1a6b6b]' : 'hover:bg-slate-50'
                            }`}
                          >
                            <span className="text-xs font-bold font-mono px-2 py-0.5 bg-teal-50 text-[#1a6b6b] border border-teal-100 rounded-md shrink-0">
                              {item.code}
                            </span>
                            <span className="text-xs font-semibold text-slate-800 truncate">
                              {item.name}
                            </span>
                            <span className="ltr:ml-auto rtl:mr-auto text-[10px] text-slate-400 font-medium whitespace-nowrap">
                              {item.category}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Recent Searches Header */}
          {recentSearches.length > 0 && (
            <div id="recent-searches-box" className="flex flex-wrap items-center gap-2 px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Clock size={12} />
                {l10n.recentSearches}
              </span>
              <div className="flex flex-wrap gap-1.5 flex-1">
                {recentSearches.map((term, i) => (
                  <button
                    key={`${term}-${i}`}
                    onClick={() => handleRecentClick(term)}
                    className="text-xs px-2.5 py-1 bg-[#1a6b6b]/5 hover:bg-[#1a6b6b]/10 text-[#1a6b6b] font-medium rounded-lg border border-[#1a6b6b]/10 hover:border-[#1a6b6b]/20 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>{term}</span>
                  </button>
                ))}
                <button
                  onClick={() => setRecentSearches([])}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold ltr:ml-auto rtl:mr-auto cursor-pointer"
                >
                  {l10n.clear}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results Counter / Category Filter Bar */}
        <div id="results-count-container" className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              {activeTab.toUpperCase()} Records
            </span>
            {selectedCategory && (
              <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 bg-[#1a6b6b] text-white rounded-full">
                {selectedCategory}
                <X size={10} className="cursor-pointer" onClick={() => setSelectedCategory(null)} />
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Show Favorites Toggle Button */}
            <button
              type="button"
              onClick={() => setShowOnlyFavorites(prev => !prev)}
              className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                showOnlyFavorites
                  ? 'bg-teal-100 border-teal-200 text-teal-700 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Star size={13} className={showOnlyFavorites ? "fill-teal-500 text-teal-500" : "text-slate-300"} />
              <span>{isRTL ? "المفضلة" : "Show Favorites"}</span>
            </button>

            <span className="text-xs font-semibold text-[#1a6b6b] bg-teal-50 border border-teal-100 rounded-full px-2.5 py-1">
              {filteredDataset.length} {l10n.resultsFound}
            </span>
          </div>
        </div>

        {/* 3. RESULTS CONTAINER */}
        {filteredDataset.length > 0 ? (
          <div id="coding-cards-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDataset.map((item, idx) => {
              const isFav = favorites.includes(item.code);
              const badgeInfo = getCategoryBadge(item.category, item.code);
              const BadgeIcon = badgeInfo.Icon;
              const codeColor = getCodeColor(item.code);

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.015, 0.15) }}
                  key={item.code}
                  onClick={() => setSelectedItem(item)}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-250 cursor-pointer flex flex-col justify-between relative group"
                >
                  <div>
                    {/* Top section: Code (text-xl, font-bold, colored based on scheme) */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-xl font-bold font-mono tracking-tight ${codeColor}`}>
                          {highlightMatch(item.code, searchQuery)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleCopyCode(item.code, e)}
                          title={l10n.copyCode}
                          className="p-1.5 opacity-60 hover:opacity-100 hover:bg-slate-50 rounded-lg text-slate-450 hover:text-slate-600 transition-colors cursor-pointer animate-none"
                        >
                          <Copy size={14} />
                        </button>
                      </div>

                      {/* Favorite star toggle */}
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(item.code, e)}
                        className="p-1.5 rounded-lg transition-colors cursor-pointer text-slate-300 hover:bg-slate-50"
                      >
                        <Star
                          size={18}
                          className={isFav ? "fill-teal-500 text-teal-500" : "text-slate-300 hover:text-slate-400"}
                        />
                      </button>
                    </div>

                    {/* Card Title (disease/procedure name): text-lg, font-bold, text-slate-800 */}
                    <h3 className="text-lg font-bold text-slate-800 leading-snug group-hover:text-slate-950 transition-colors mt-2">
                      {highlightMatch(item.name, searchQuery)}
                    </h3>

                    {/* Category badge with color: text-xs */}
                    <div className="mt-3 flex items-center">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${badgeInfo.bg}`}>
                        <BadgeIcon size={12} />
                        {highlightMatch(item.category, searchQuery)}
                      </span>
                    </div>

                    {/* Description: text-sm, text-slate-500 */}
                    <p className="text-sm text-slate-500 mt-3 line-clamp-2 leading-relaxed">
                      {highlightMatch(item.description, searchQuery)}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-450 font-medium">
                    <span className="truncate max-w-[70%] text-slate-400">
                      {highlightMatch(item.subcategory, searchQuery)}
                    </span>
                    <span className={`${codeColor} group-hover:translate-x-1 transition-transform flex items-center gap-0.5 shrink-0 font-bold opacity-0 group-hover:opacity-100`}>
                      {l10n.details} <ChevronRight size={14} />
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 px-4 bg-white rounded-2xl border border-slate-100 shadow-sm"
          >
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              {showOnlyFavorites ? (
                <Star className="text-teal-500 fill-teal-500" size={32} />
              ) : (
                <Search className="text-slate-200" size={32} />
              )}
            </div>
            <p className="text-base font-bold text-slate-500 mb-1 text-center">
              {showOnlyFavorites 
                ? (isRTL ? "لا توجد مفضلات محفوظة بعد" : "No favorites saved yet.")
                : (isRTL ? "لم يتم العثور على نتائج" : "No results found")
              }
            </p>
            <p className="text-sm text-slate-400 text-center max-w-sm">
              {showOnlyFavorites
                ? (isRTL 
                    ? "انقر على رمز النجمة في أي كود لحفظه للمراجعة السريعة لاحقاً."
                    : "Click the star icon on any code to save it.")
                : (isRTL 
                    ? "حاول البحث بالرمز أو اسم المرض أو الفئة" 
                    : "Try adjusting your query, choosing a different category or switching schemes")
              }
            </p>
            {showOnlyFavorites ? (
              <button
                onClick={() => setShowOnlyFavorites(false)}
                className="mt-6 text-xs font-bold px-5 py-2.5 bg-[#1a6b6b] hover:bg-[#155555] text-white rounded-xl transition-colors cursor-pointer shadow-sm"
              >
                {isRTL ? "إظهار كافة الرموز" : "Show All Codes"}
              </button>
            ) : (
              <button
                onClick={() => { handleClearSearch(); setSelectedCategory(null); }}
                className="mt-6 text-xs font-bold px-5 py-2.5 bg-[#1a6b6b] hover:bg-[#155555] text-white rounded-xl transition-colors cursor-pointer shadow-sm"
              >
                {isRTL ? "إعادة تعيين البحث" : "Reset Filters"}
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* 4. DETAILS DIALOG / VIBRANT MODAL */}
      <AnimatePresence>
        {selectedItem && (
          <div id="coding-detail-dialog-overlay" className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setSelectedItem(null)} />

            {/* Vibrant Modal Box */}
            <motion.div
              id="coding-detail-dialog-modal"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.3 }}
              className="bg-white rounded-2xl w-full max-w-lg shadow-2xl relative z-10 overflow-hidden border border-slate-100"
            >
              {/* Vibrant Header: bg-teal-600, text-white, rounded-t-2xl, p-4 */}
              <div className="bg-teal-600 text-white p-4 flex justify-between items-start rounded-t-2xl">
                <div>
                  <div className="flex items-center gap-2.5">
                    {/* Code in header: text-2xl, font-bold, text-white */}
                    <span className="text-2xl font-bold text-white tracking-tight font-mono">
                      {selectedItem.code}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleCopyCode(selectedItem.code, e)}
                      className="px-2 py-0.5 text-teal-100 hover:text-white hover:bg-teal-700/60 border border-teal-500/50 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Copy size={11} /> {l10n.copyCode}
                    </button>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1.5 leading-snug">
                    {selectedItem.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="p-1.5 text-teal-100 hover:text-white hover:bg-teal-700/50 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content container */}
              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto w-full">
                
                {/* Description: bg-slate-50, rounded-xl, p-4, text-sm */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Info size={13} className="text-teal-600" />
                    {l10n.description}
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
                    {selectedItem.description}
                  </p>
                </div>

                {/* Categorization details & Category badge with color */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      {l10n.category}
                    </h4>
                    <div>
                      {(() => {
                        const bInfo = getCategoryBadge(selectedItem.category, selectedItem.code);
                        const BIcon = bInfo.Icon;
                        return (
                          <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border ${bInfo.bg}`}>
                            <BIcon size={12} />
                            {selectedItem.category}
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      {l10n.subcategory}
                    </h4>
                    <span className="text-sm font-semibold text-slate-600 block bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      {selectedItem.subcategory}
                    </span>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  {l10n.close}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. FLOATING POPUP SUCCESS TOAST */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] bg-slate-900 border border-slate-800 text-white shadow-xl px-4 py-2.5 rounded-full flex items-center gap-2 max-w-sm"
          >
            <span className="w-5 h-5 bg-[#059669] text-white flex items-center justify-center rounded-full">
              <Check size={12} />
            </span>
            <span className="text-xs font-semibold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
