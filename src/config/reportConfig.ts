// Configuration system for flexible report generation
export interface FieldMapping {
  label: string;
  path: string; // JSON path to the data
  unit?: string;
  format?: 'number' | 'text' | 'percentage' | 'date';
  classification?: {
    ranges: Array<{
      min: number;
      max: number;
      label: string;
      color: string;
    }>;
  };
}

export interface SectionConfig {
  title: string;
  fields: FieldMapping[];
  displayCondition?: string; // JSON path to check if section should be displayed
}

export interface AssessmentTypeConfig {
  assessment_id: string;
  name: string;
  description: string;
  sections: SectionConfig[];
  template: string; // HTML template name
}

// Configuration for different assessment types
export const assessmentConfigs: AssessmentTypeConfig[] = [
  {
    assessment_id: "as_hr_02",
    name: "Health & Fitness Assessment",
    description: "Comprehensive health and fitness evaluation",
    template: "health_fitness_template",
    sections: [
      {
        title: "Overall Health Score",
        fields: [
          {
            label: "Overall Accuracy",
            path: "accuracy",
            unit: "%",
            format: "percentage",
            classification: {
              ranges: [
                { min: 0, max: 40, label: "Poor", color: "#ef4444" },
                { min: 41, max: 60, label: "Fair", color: "#f59e0b" },
                { min: 61, max: 80, label: "Good", color: "#10b981" },
                { min: 81, max: 100, label: "Excellent", color: "#059669" }
              ]
            }
          }
        ]
      },
      {
        title: "Key Body Vitals",
        fields: [
          {
            label: "Heart Rate",
            path: "vitalsMap.vitals.heart_rate",
            unit: "bpm",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 60, label: "Low", color: "#3b82f6" },
                { min: 61, max: 100, label: "Normal", color: "#10b981" },
                { min: 101, max: 150, label: "Elevated", color: "#f59e0b" },
                { min: 151, max: 200, label: "High", color: "#ef4444" }
              ]
            }
          },
          {
            label: "Blood Pressure (Systolic)",
            path: "vitalsMap.vitals.bp_sys",
            unit: "mmHg",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 120, label: "Normal", color: "#10b981" },
                { min: 121, max: 139, label: "Elevated", color: "#f59e0b" },
                { min: 140, max: 180, label: "High", color: "#ef4444" },
                { min: 181, max: 300, label: "Very High", color: "#dc2626" }
              ]
            }
          },
          {
            label: "Blood Pressure (Diastolic)",
            path: "vitalsMap.vitals.bp_dia",
            unit: "mmHg",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 80, label: "Normal", color: "#10b981" },
                { min: 81, max: 89, label: "Elevated", color: "#f59e0b" },
                { min: 90, max: 120, label: "High", color: "#ef4444" },
                { min: 121, max: 200, label: "Very High", color: "#dc2626" }
              ]
            }
          },
          {
            label: "Oxygen Saturation",
            path: "vitalsMap.vitals.oxy_sat_prcnt",
            unit: "%",
            format: "percentage"
          },
          {
            label: "Respiratory Rate",
            path: "vitalsMap.vitals.resp_rate",
            unit: "breaths/min",
            format: "number"
          }
        ]
      },
      {
        title: "Heart Health",
        fields: [
          {
            label: "Heart Rate Reserve",
            path: "vitalsMap.metadata.heart_scores.HRR",
            unit: "bpm",
            format: "text"
          },
          {
            label: "Target Heart Rate Range",
            path: "vitalsMap.metadata.heart_scores.THRR",
            format: "text"
          },
          {
            label: "Heart Utilization",
            path: "vitalsMap.metadata.heart_scores.heart_utilized",
            unit: "%",
            format: "percentage"
          },
          {
            label: "Stress Index",
            path: "vitalsMap.metadata.heart_scores.stress_index",
            format: "number"
          }
        ]
      },
      {
        title: "Stress Level",
        fields: [
          {
            label: "Stress Index",
            path: "vitalsMap.metadata.heart_scores.stress_index",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 1, label: "Low", color: "#10b981" },
                { min: 1.1, max: 2, label: "Moderate", color: "#f59e0b" },
                { min: 2.1, max: 3, label: "High", color: "#ef4444" },
                { min: 3.1, max: 10, label: "Very High", color: "#dc2626" }
              ]
            }
          },
          {
            label: "Heart Rate Variability (RMSSD)",
            path: "vitalsMap.metadata.heart_scores.rmssd",
            format: "number"
          }
        ]
      },
      {
        title: "Fitness Levels",
        fields: [
          {
            label: "VO2 Max",
            path: "vitalsMap.metadata.physiological_scores.vo2max",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 30, label: "Poor", color: "#ef4444" },
                { min: 31, max: 40, label: "Fair", color: "#f59e0b" },
                { min: 41, max: 50, label: "Good", color: "#10b981" },
                { min: 51, max: 100, label: "Excellent", color: "#059669" }
              ]
            }
          },
          {
            label: "Cardiovascular Endurance",
            path: "exercises[?(@.id==235)].setList[0].time",
            unit: "seconds",
            format: "number"
          },
          {
            label: "Exercise Intensity",
            path: "vitalsMap.metadata.physiological_scores.intensity",
            format: "text"
          }
        ]
      },
      {
        title: "Posture",
        fields: [
          {
            label: "Frontal View Score",
            path: "exercises[?(@.id==73)].analysisScore",
            unit: "%",
            format: "percentage"
          },
          {
            label: "Side View Score",
            path: "exercises[?(@.id==74)].analysisScore",
            unit: "%",
            format: "percentage"
          }
        ]
      },
      {
        title: "Body Composition",
        fields: [
          {
            label: "BMI",
            path: "bodyCompositionData.BMI",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 18.5, label: "Underweight", color: "#3b82f6" },
                { min: 18.6, max: 24.9, label: "Normal", color: "#10b981" },
                { min: 25, max: 29.9, label: "Overweight", color: "#f59e0b" },
                { min: 30, max: 100, label: "Obese", color: "#ef4444" }
              ]
            }
          },
          {
            label: "Body Fat Percentage",
            path: "bodyCompositionData.BFC",
            unit: "%",
            format: "percentage"
          },
          {
            label: "Lean Mass",
            path: "bodyCompositionData.LM",
            unit: "kg",
            format: "number"
          },
          {
            label: "Fat Mass",
            path: "bodyCompositionData.FM",
            unit: "kg",
            format: "number"
          },
          {
            label: "Basal Metabolic Rate",
            path: "bodyCompositionData.BMR",
            unit: "kcal/day",
            format: "number"
          }
        ]
      }
    ]
  },
  {
    assessment_id: "as_card_01",
    name: "Cardiac Assessment",
    description: "Focused cardiac health evaluation",
    template: "cardiac_template",
    sections: [
      {
        title: "Overall Health Score",
        fields: [
          {
            label: "Overall Accuracy",
            path: "accuracy",
            unit: "%",
            format: "percentage",
            classification: {
              ranges: [
                { min: 0, max: 40, label: "Poor", color: "#ef4444" },
                { min: 41, max: 60, label: "Fair", color: "#f59e0b" },
                { min: 61, max: 80, label: "Good", color: "#10b981" },
                { min: 81, max: 100, label: "Excellent", color: "#059669" }
              ]
            }
          }
        ]
      },
      {
        title: "Key Body Vitals",
        fields: [
          {
            label: "Heart Rate",
            path: "vitalsMap.vitals.heart_rate",
            unit: "bpm",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 60, label: "Low", color: "#3b82f6" },
                { min: 61, max: 100, label: "Normal", color: "#10b981" },
                { min: 101, max: 150, label: "Elevated", color: "#f59e0b" },
                { min: 151, max: 200, label: "High", color: "#ef4444" }
              ]
            }
          },
          {
            label: "Blood Pressure (Systolic)",
            path: "vitalsMap.vitals.bp_sys",
            unit: "mmHg",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 120, label: "Normal", color: "#10b981" },
                { min: 121, max: 139, label: "Elevated", color: "#f59e0b" },
                { min: 140, max: 180, label: "High", color: "#ef4444" },
                { min: 181, max: 300, label: "Very High", color: "#dc2626" }
              ]
            }
          },
          {
            label: "Blood Pressure (Diastolic)",
            path: "vitalsMap.vitals.bp_dia",
            unit: "mmHg",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 80, label: "Normal", color: "#10b981" },
                { min: 81, max: 89, label: "Elevated", color: "#f59e0b" },
                { min: 90, max: 120, label: "High", color: "#ef4444" },
                { min: 121, max: 200, label: "Very High", color: "#dc2626" }
              ]
            }
          }
        ]
      },
      {
        title: "Cardiovascular Endurance",
        fields: [
          {
            label: "Jog Test Time",
            path: "exercises[?(@.id==235)].setList[0].time",
            unit: "seconds",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 30, label: "Poor", color: "#ef4444" },
                { min: 31, max: 60, label: "Fair", color: "#f59e0b" },
                { min: 61, max: 90, label: "Good", color: "#10b981" },
                { min: 91, max: 200, label: "Excellent", color: "#059669" }
              ]
            }
          },
          {
            label: "Cardiac Output",
            path: "vitalsMap.metadata.cardiovascular.cardiac_out",
            unit: "L/min",
            format: "number"
          },
          {
            label: "Mean Arterial Pressure",
            path: "vitalsMap.metadata.cardiovascular.map",
            unit: "mmHg",
            format: "number"
          }
        ]
      },
      {
        title: "Body Composition",
        fields: [
          {
            label: "BMI",
            path: "bodyCompositionData.BMI",
            format: "number",
            classification: {
              ranges: [
                { min: 0, max: 18.5, label: "Underweight", color: "#3b82f6" },
                { min: 18.6, max: 24.9, label: "Normal", color: "#10b981" },
                { min: 25, max: 29.9, label: "Overweight", color: "#f59e0b" },
                { min: 30, max: 100, label: "Obese", color: "#ef4444" }
              ]
            }
          },
          {
            label: "Body Fat Percentage",
            path: "bodyCompositionData.BFC",
            unit: "%",
            format: "percentage"
          },
          {
            label: "Lean Mass",
            path: "bodyCompositionData.LM",
            unit: "kg",
            format: "number"
          }
        ]
      }
    ]
  }
];

// Helper function to get configuration by assessment ID
export function getConfigByAssessmentId(assessmentId: string): AssessmentTypeConfig | null {
  return assessmentConfigs.find(config => config.assessment_id === assessmentId) || null;
}

// Helper function to get all configurations
export function getAllConfigs(): AssessmentTypeConfig[] {
  return assessmentConfigs;
}
