import { AssessmentData } from '../data';
import { FieldMapping, AssessmentTypeConfig } from '../config/reportConfig';

// Utility function to extract data from JSON using dot notation and array queries
export function extractDataFromPath(data: any, path: string): any {
  if (!path || !data) return null;

  // Handle array queries like "exercises[?(@.id==235)].setList[0].time"
  if (path.includes('[?(@')) {
    return extractArrayQueryData(data, path);
  }

  // Handle simple dot notation
  const keys = path.split('.');
  let result = data;

  for (const key of keys) {
    if (result === null || result === undefined) {
      return null;
    }
    result = result[key];
  }

  return result;
}

// Handle array queries with conditions
function extractArrayQueryData(data: any, path: string): any {
  // Split by brackets but keep the brackets
  const parts = path.split(/(\[|\])/);
  let result = data;
  let i = 0;

  while (i < parts.length) {
    const part = parts[i];
    
    if (part === '' || part === '[' || part === ']') {
      i++;
      continue;
    }

    if (part.startsWith('?(@')) {
      // Handle query condition like "?(@.id==235)"
      const condition = part.match(/@\.(\w+)==([^)]+)/);
      if (condition && Array.isArray(result)) {
        const [, field, value] = condition;
        const numValue = isNaN(Number(value)) ? value : Number(value);
        result = result.find((item: any) => item[field] === numValue);
      }
    } else if (part.match(/^\d+$/)) {
      // Handle array index like "0"
      const index = parseInt(part);
      if (Array.isArray(result) && result[index] !== undefined) {
        result = result[index];
      } else {
        return null;
      }
    } else {
      // Handle object property
      if (result && typeof result === 'object') {
        result = result[part];
      } else {
        return null;
      }
    }
    i++;
  }

  return result;
}

// Format value based on field configuration
export function formatValue(value: any, field: FieldMapping): string {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  switch (field.format) {
    case 'number':
      return typeof value === 'number' ? value.toString() : value;
    case 'percentage':
      const numValue = typeof value === 'number' ? value : parseFloat(value);
      return isNaN(numValue) ? value : `${numValue.toFixed(1)}%`;
    case 'date':
      return new Date(value).toLocaleDateString();
    case 'text':
    default:
      return value.toString();
  }
}

// Get classification for a value
export function getClassification(value: any, field: FieldMapping): { label: string; color: string } | null {
  if (!field.classification || !field.classification.ranges) {
    return null;
  }

  const numValue = typeof value === 'number' ? value : parseFloat(value);
  if (isNaN(numValue)) {
    return null;
  }

  for (const range of field.classification.ranges) {
    if (numValue >= range.min && numValue <= range.max) {
      return { label: range.label, color: range.color };
    }
  }

  return null;
}

// Extract all field data for a section
export function extractSectionData(data: AssessmentData, section: any): Array<{
  label: string;
  value: string;
  unit?: string;
  classification?: { label: string; color: string };
}> {
  return section.fields.map((field: FieldMapping) => {
    const rawValue = extractDataFromPath(data, field.path);
    const formattedValue = formatValue(rawValue, field);
    const classification = getClassification(rawValue, field);

    return {
      label: field.label,
      value: formattedValue,
      unit: field.unit,
      classification
    };
  });
}

// Extract all data for an assessment
export function extractAssessmentData(data: AssessmentData, config: AssessmentTypeConfig): Array<{
  title: string;
  fields: Array<{
    label: string;
    value: string;
    unit?: string;
    classification?: { label: string; color: string };
  }>;
}> {
  return config.sections.map(section => ({
    title: section.title,
    fields: extractSectionData(data, section)
  }));
}

// Get assessment metadata
export function getAssessmentMetadata(data: AssessmentData): {
  sessionId: string;
  assessmentId: string;
  assessmentName: string;
  timestamp: string;
  gender: string;
  age?: string;
  height: number;
  weight: number;
} {
  return {
    sessionId: data.session_id,
    assessmentId: data.assessment_id,
    assessmentName: data.assessment_id === 'as_hr_02' ? 'Health & Fitness Assessment' : 
                   data.assessment_id === 'as_card_01' ? 'Cardiac Assessment' : 
                   'Unknown Assessment',
    timestamp: new Date(data.timestamp).toLocaleString(),
    gender: data.gender,
    age: data.bodyCompositionData.Age || undefined,
    height: data.height,
    weight: data.weight
  };
}
