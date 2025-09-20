# Assessment Management System

A full-stack web application with user authentication and flexible PDF report generation system. The system generates different types of reports from pre-existing assessment data without requiring code modifications for new assessment types.

## Features

- **User Authentication**: Secure registration and login system with JWT tokens
- **Flexible Report Generation**: Configuration-driven PDF report generation
- **Multiple Assessment Types**: Support for different assessment formats (Health & Fitness, Cardiac, etc.)
- **Dynamic Data Mapping**: JSON path-based field mapping for flexible data extraction
- **Classification System**: Configurable value ranges with color-coded classifications
- **Modern UI**: React frontend with Tailwind CSS styling

## Technology Stack

### Backend
- **Node.js** with **TypeScript**
- **Express.js** for REST API
- **Puppeteer** for PDF generation
- **Handlebars** for HTML templating
- **bcryptjs** for password hashing
- **jsonwebtoken** for authentication
- **CORS** and **Helmet** for security

### Frontend
- **React** with **TypeScript**
- **Tailwind CSS** for styling
- **Axios** for API communication
- **React Router** for navigation

## Project Structure

```
├── src/                          # Backend source code
│   ├── config/                   # Configuration files
│   │   └── reportConfig.ts       # Assessment type configurations
│   ├── middleware/               # Express middleware
│   │   └── auth.ts              # Authentication middleware
│   ├── models/                   # Data models
│   │   └── User.ts              # User model and storage
│   ├── routes/                   # API routes
│   │   ├── auth.ts              # Authentication routes
│   │   └── reports.ts           # Report generation routes
│   ├── services/                 # Business logic
│   │   └── pdfGenerator.ts      # PDF generation service
│   ├── templates/                # HTML templates
│   │   └── base.html            # Base PDF template
│   ├── utils/                    # Utility functions
│   │   └── dataExtractor.ts     # Data extraction utilities
│   ├── data.ts                   # Sample assessment data
│   └── server.ts                 # Express server setup
├── client/                       # React frontend
│   ├── src/
│   │   ├── components/           # React components
│   │   ├── contexts/             # React contexts
│   │   ├── services/             # API services
│   │   └── App.tsx              # Main app component
├── generated-reports/            # Generated PDF files
├── package.json                  # Backend dependencies
└── README.md                     # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### 1. Clone and Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### 3. Start the Application

```bash
# Start both backend and frontend in development mode
npm run dev

# Or start them separately:
# Backend only
npm run server:dev

# Frontend only (in another terminal)
npm run client:dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## Usage

### 1. User Registration/Login
- Navigate to http://localhost:3000
- Register a new account or login with existing credentials
- JWT token is automatically stored and used for API requests

### 2. Generate Reports
- After login, you'll see the Dashboard with available assessments
- Select a session ID from the dropdown
- Click "Generate PDF Report" to create a new report
- Download generated reports from the "Generated Reports" section

### 3. Available Sample Data
The system includes two sample assessments:
- **session_001**: Health & Fitness Assessment (as_hr_02)
- **session_002**: Cardiac Assessment (as_card_01)

## Configuration System

The system is designed to be completely configuration-driven. Here's how to add new assessment types or modify existing ones:

### Adding New Assessment Types

1. **Add Sample Data** in `src/data.ts`:
```typescript
export const newAssessment: AssessmentData = {
  session_id: "session_003",
  assessment_id: "as_new_01",
  // ... assessment data
};
```

2. **Add Configuration** in `src/config/reportConfig.ts`:
```typescript
{
  assessment_id: "as_new_01",
  name: "New Assessment Type",
  description: "Description of the new assessment",
  template: "new_template", // or use "base_template"
  sections: [
    {
      title: "Section Title",
      fields: [
        {
          label: "Field Label",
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

### Field Mapping Examples

The system supports flexible JSON path mapping:

```typescript
// Simple field access
path: "accuracy"                    // → data.accuracy

// Nested object access
path: "vitalsMap.vitals.heart_rate" // → data.vitalsMap.vitals.heart_rate

// Array query with condition
path: "exercises[?(@.id==235)].setList[0].time" // → Find exercise with id=235, get first set's time
```

### Classification Ranges

Configure value ranges with color-coded classifications:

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

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/logout` - Logout

### Reports
- `POST /api/reports/generate-report` - Generate PDF report
- `GET /api/reports/generate-report/:session_id` - Generate PDF report (GET)
- `GET /api/reports/assessments` - Get all assessments
- `GET /api/reports/config/:assessment_id` - Get assessment configuration
- `GET /api/reports/configs` - Get all configurations
- `GET /api/reports/generated-pdfs` - Get list of generated PDFs
- `GET /api/reports/download/:filename` - Download PDF file
- `DELETE /api/reports/cleanup` - Clean up old PDFs

## Development

### Building for Production

```bash
# Build both backend and frontend
npm run build

# Start production server
npm start
```

### Code Structure

- **Backend**: TypeScript with Express.js, modular architecture
- **Frontend**: React with TypeScript, component-based architecture
- **Configuration**: JSON-based configuration system for maximum flexibility
- **PDF Generation**: Puppeteer with Handlebars templates

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- CORS protection
- Rate limiting
- Helmet security headers
- Input validation

## File Storage

- Generated PDFs are stored in the `generated-reports/` directory
- Automatic cleanup of old files (configurable)
- Static file serving for PDF downloads

## Troubleshooting

### Common Issues

1. **Port conflicts**: Change PORT in .env file
2. **CORS errors**: Update FRONTEND_URL in .env
3. **PDF generation fails**: Ensure Puppeteer dependencies are installed
4. **Authentication issues**: Check JWT_SECRET configuration

### Logs

- Backend logs are displayed in the console
- Frontend errors are shown in browser console
- API errors include detailed error messages

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
