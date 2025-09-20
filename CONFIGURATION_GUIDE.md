# Configuration System Guide

This guide explains how to configure the Assessment Management System to handle different assessment types, modify data field mappings, and update classification ranges without code changes.

## Overview

The system uses a configuration-driven approach where all assessment types, field mappings, and classifications are defined in configuration files. This allows for maximum flexibility without requiring code modifications.

## Configuration Files

### Main Configuration: `src/config/reportConfig.ts`

This file contains all assessment type configurations, field mappings, and classification ranges.

## Adding New Assessment Types

### Step 1: Add Sample Data

First, add your assessment data to `src/data.ts`:

```typescript
export const newAssessmentType: AssessmentData = {
  "session_id": "session_003",
  "assessment_id": "as_new_01",
  "accuracy": 85,
  // ... your assessment data structure
};
```

### Step 2: Add Configuration

Add a new configuration object to the `assessmentConfigs` array in `src/config/reportConfig.ts`:

```typescript
{
  assessment_id: "as_new_01",
  name: "New Assessment Type",
  description: "Description of what this assessment measures",
  template: "base_template", // or create a custom template
  sections: [
    {
      title: "Section Title",
      fields: [
        {
          label: "Field Display Name",
          path: "json.path.to.data",
          unit: "unit",
          format: "number",
          classification: {
            ranges: [
              { min: 0, max: 50, label: "Low", color: "#ef4444" },
              { min: 51, max: 100, label: "High", color: "#10b981" }
            ]
          }
        }
      ]
    }
  ]
}
```

## Field Mapping System

### JSON Path Syntax

The system supports flexible JSON path mapping using dot notation and array queries:

#### Simple Field Access
```typescript
path: "accuracy"                    // → data.accuracy
path: "gender"                      // → data.gender
path: "height"                      // → data.height
```

#### Nested Object Access
```typescript
path: "vitalsMap.vitals.heart_rate"           // → data.vitalsMap.vitals.heart_rate
path: "bodyCompositionData.BMI"               // → data.bodyCompositionData.BMI
path: "vitalsMap.metadata.heart_scores.HRR"   // → data.vitalsMap.metadata.heart_scores.HRR
```

#### Array Queries with Conditions
```typescript
// Find exercise with specific ID and get its time
path: "exercises[?(@.id==235)].setList[0].time"

// Find exercise with specific ID and get analysis score
path: "exercises[?(@.id==73)].analysisScore"

// Get first exercise's name
path: "exercises[0].name"
```

#### Complex Array Queries
```typescript
// Find exercise by ID, get first set, get first additional field value
path: "exercises[?(@.id==259)].setList[0].additionalFields[0].fieldValue"

// Find exercise by name and get correct reps
path: "exercises[?(@.name=='Squat')].correctReps"
```

### Field Configuration Options

```typescript
{
  label: "Display Name",           // How the field appears in the report
  path: "json.path.to.data",       // JSON path to extract data
  unit: "bpm",                     // Optional unit (e.g., "bpm", "mmHg", "%")
  format: "number",                // Format: "number", "text", "percentage", "date"
  classification: {                // Optional classification ranges
    ranges: [
      { min: 0, max: 60, label: "Low", color: "#ef4444" },
      { min: 61, max: 100, label: "Normal", color: "#10b981" },
      { min: 101, max: 200, label: "High", color: "#f59e0b" }
    ]
  }
}
```

## Classification System

### Color Coding

Use standard color codes for consistency:

```typescript
// Red shades (Poor/Danger)
"#ef4444"  // Light red
"#dc2626"  // Medium red
"#b91c1c"  // Dark red

// Yellow/Orange shades (Fair/Warning)
"#f59e0b"  // Amber
"#d97706"  // Orange
"#ea580c"  // Dark orange

// Green shades (Good/Excellent)
"#10b981"  // Emerald
"#059669"  // Dark emerald
"#047857"  // Very dark emerald

// Blue shades (Info/Low)
"#3b82f6"  // Blue
"#2563eb"  // Dark blue
"#1d4ed8"  // Very dark blue
```

### Classification Examples

#### Heart Rate Classification
```typescript
classification: {
  ranges: [
    { min: 0, max: 60, label: "Low", color: "#3b82f6" },
    { min: 61, max: 100, label: "Normal", color: "#10b981" },
    { min: 101, max: 150, label: "Elevated", color: "#f59e0b" },
    { min: 151, max: 200, label: "High", color: "#ef4444" }
  ]
}
```

#### BMI Classification
```typescript
classification: {
  ranges: [
    { min: 0, max: 18.5, label: "Underweight", color: "#3b82f6" },
    { min: 18.6, max: 24.9, label: "Normal", color: "#10b981" },
    { min: 25, max: 29.9, label: "Overweight", color: "#f59e0b" },
    { min: 30, max: 100, label: "Obese", color: "#ef4444" }
  ]
}
```

#### Performance Score Classification
```typescript
classification: {
  ranges: [
    { min: 0, max: 40, label: "Poor", color: "#ef4444" },
    { min: 41, max: 60, label: "Fair", color: "#f59e0b" },
    { min: 61, max: 80, label: "Good", color: "#10b981" },
    { min: 81, max: 100, label: "Excellent", color: "#059669" }
  ]
}
```

## Section Organization

### Section Structure
```typescript
{
  title: "Section Title",          // Section header in the report
  fields: [                        // Array of fields in this section
    // ... field configurations
  ],
  displayCondition: "optional.path" // Optional: only show if this path has a value
}
```

### Common Section Types

#### Overall Health Score
```typescript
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
}
```

#### Key Body Vitals
```typescript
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
    }
  ]
}
```

## Modifying Existing Configurations

### Adding New Fields to Existing Sections

1. Find the assessment configuration in `src/config/reportConfig.ts`
2. Locate the section you want to modify
3. Add new field objects to the `fields` array:

```typescript
{
  title: "Existing Section",
  fields: [
    // ... existing fields
    {
      label: "New Field",
      path: "new.data.path",
      unit: "unit",
      format: "number"
    }
  ]
}
```

### Modifying Classification Ranges

1. Find the field with the classification you want to modify
2. Update the `ranges` array:

```typescript
classification: {
  ranges: [
    { min: 0, max: 30, label: "Very Low", color: "#3b82f6" },    // New range
    { min: 31, max: 60, label: "Low", color: "#6b7280" },       // Modified range
    { min: 61, max: 100, label: "Normal", color: "#10b981" },   // Existing range
    { min: 101, max: 150, label: "High", color: "#f59e0b" }     // Existing range
  ]
}
```

### Adding New Sections

Add new section objects to the `sections` array:

```typescript
{
  assessment_id: "existing_assessment",
  // ... other config
  sections: [
    // ... existing sections
    {
      title: "New Section",
      fields: [
        {
          label: "New Field 1",
          path: "data.path.1",
          unit: "unit"
        },
        {
          label: "New Field 2",
          path: "data.path.2",
          format: "percentage"
        }
      ]
    }
  ]
}
```

## Custom Templates

### Using Base Template

Most assessments can use the base template by setting:
```typescript
template: "base_template"
```

### Creating Custom Templates

1. Create a new HTML file in `src/templates/` (e.g., `custom_template.html`)
2. Use Handlebars syntax for dynamic content
3. Reference the template in your configuration:

```typescript
template: "custom_template"
```

### Template Variables

Available variables in templates:
- `{{assessmentName}}` - Assessment type name
- `{{sessionId}}` - Session ID
- `{{assessmentId}}` - Assessment ID
- `{{timestamp}}` - Assessment timestamp
- `{{gender}}` - Patient gender
- `{{age}}` - Patient age (if available)
- `{{height}}` - Patient height
- `{{weight}}` - Patient weight
- `{{sections}}` - Array of sections with fields
- `{{generatedDate}}` - Report generation date

## Testing Configuration Changes

1. Make your configuration changes
2. Restart the development server: `npm run dev`
3. Test with sample data using the web interface
4. Verify that:
   - Fields display correctly
   - Data is extracted properly
   - Classifications work as expected
   - PDF generation succeeds

## Best Practices

### Field Naming
- Use clear, descriptive labels
- Include units where appropriate
- Be consistent with terminology

### Classification Ranges
- Use medically/statistically appropriate ranges
- Ensure ranges don't overlap
- Use consistent color coding across similar metrics
- Include all possible value ranges

### Section Organization
- Group related fields logically
- Use clear section titles
- Order sections by importance or logical flow
- Keep sections manageable in size

### Performance Considerations
- Avoid overly complex JSON paths
- Test with large datasets
- Consider caching for frequently accessed configurations

## Troubleshooting

### Common Issues

1. **Field not displaying**: Check JSON path syntax
2. **Wrong data extracted**: Verify path points to correct data
3. **Classification not working**: Ensure ranges cover all possible values
4. **PDF generation fails**: Check for missing required fields

### Debugging Tips

1. Use the API endpoint `/api/reports/config/:assessment_id` to verify configuration
2. Check browser console for JavaScript errors
3. Review server logs for backend errors
4. Test with simple field mappings first, then add complexity

This configuration system provides the flexibility to handle any assessment type without code changes, making the system highly adaptable to different use cases and requirements.
