import { Router, Request, Response } from 'express';
import { PDFGenerator } from '../services/pdfGenerator';
import { getAssessmentBySessionId, getAllAssessments } from '../data';
import { getConfigByAssessmentId, getAllConfigs } from '../config/reportConfig';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const pdfGenerator = new PDFGenerator();

// Generate PDF report for a specific session
router.post('/generate-report', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { session_id } = req.body;

    if (!session_id) {
      res.status(400).json({ error: 'session_id is required' });
      return;
    }

    // Get assessment data
    const assessmentData = getAssessmentBySessionId(session_id);
    if (!assessmentData) {
      res.status(404).json({ error: `No assessment data found for session ID: ${session_id}` });
      return;
    }

    // Get configuration for this assessment type
    const config = getConfigByAssessmentId(assessmentData.assessment_id);
    if (!config) {
      res.status(400).json({ error: `No configuration found for assessment type: ${assessmentData.assessment_id}` });
      return;
    }

    // Generate PDF
    const pdfPath = await pdfGenerator.generatePDF(assessmentData, config);
    const filename = pdfPath.split('/').pop() || pdfPath.split('\\').pop();

    res.json({
      success: true,
      message: 'PDF report generated successfully',
      data: {
        session_id,
        assessment_id: assessmentData.assessment_id,
        filename,
        filepath: pdfPath,
        generated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Report generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate PDF report',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get PDF report for a specific session (GET method)
router.get('/generate-report/:session_id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { session_id } = req.params;

    // Get assessment data
    const assessmentData = getAssessmentBySessionId(session_id);
    if (!assessmentData) {
      res.status(404).json({ error: `No assessment data found for session ID: ${session_id}` });
      return;
    }

    // Get configuration for this assessment type
    const config = getConfigByAssessmentId(assessmentData.assessment_id);
    if (!config) {
      res.status(400).json({ error: `No configuration found for assessment type: ${assessmentData.assessment_id}` });
      return;
    }

    // Generate PDF
    const pdfPath = await pdfGenerator.generatePDF(assessmentData, config);
    const filename = pdfPath.split('/').pop() || pdfPath.split('\\').pop();

    res.json({
      success: true,
      message: 'PDF report generated successfully',
      data: {
        session_id,
        assessment_id: assessmentData.assessment_id,
        filename,
        filepath: pdfPath,
        generated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Report generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate PDF report',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get list of available assessments
router.get('/assessments', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const assessments = getAllAssessments();
    
    res.json({
      success: true,
      data: assessments.map(assessment => ({
        session_id: assessment.session_id,
        assessment_id: assessment.assessment_id,
        timestamp: assessment.timestamp,
        gender: assessment.gender,
        height: assessment.height,
        weight: assessment.weight
      }))
    });
  } catch (error) {
    console.error('Get assessments error:', error);
    res.status(500).json({ error: 'Failed to retrieve assessments' });
  }
});

// Get assessment configuration
router.get('/config/:assessment_id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { assessment_id } = req.params;
    const config = getConfigByAssessmentId(assessment_id);

    if (!config) {
      res.status(404).json({ error: `No configuration found for assessment type: ${assessment_id}` });
      return;
    }

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Get config error:', error);
    res.status(500).json({ error: 'Failed to retrieve configuration' });
  }
});

// Get all available configurations
router.get('/configs', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const configs = getAllConfigs();
    
    res.json({
      success: true,
      data: configs.map(config => ({
        assessment_id: config.assessment_id,
        name: config.name,
        description: config.description
      }))
    });
  } catch (error) {
    console.error('Get configs error:', error);
    res.status(500).json({ error: 'Failed to retrieve configurations' });
  }
});

// Get list of generated PDFs
router.get('/generated-pdfs', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const pdfs = pdfGenerator.getGeneratedPDFs();
    
    res.json({
      success: true,
      data: pdfs.map(pdfPath => {
        const filename = pdfPath.split('/').pop() || pdfPath.split('\\').pop();
        return {
          filename,
          filepath: pdfPath
        };
      })
    });
  } catch (error) {
    console.error('Get PDFs error:', error);
    res.status(500).json({ error: 'Failed to retrieve generated PDFs' });
  }
});

// Download a specific PDF
router.get('/download/:filename', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { filename } = req.params;
    const pdfs = pdfGenerator.getGeneratedPDFs();
    const pdfPath = pdfs.find(pdf => pdf.includes(filename));

    if (!pdfPath) {
      res.status(404).json({ error: 'PDF file not found' });
      return;
    }

    res.download(pdfPath, filename);
  } catch (error) {
    console.error('Download PDF error:', error);
    res.status(500).json({ error: 'Failed to download PDF' });
  }
});

// Clean up old PDFs
router.delete('/cleanup', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { days = 7 } = req.body;
    const deletedCount = pdfGenerator.cleanupOldPDFs(Number(days));

    res.json({
      success: true,
      message: `Cleaned up ${deletedCount} old PDF files`,
      deleted_count: deletedCount
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({ error: 'Failed to cleanup old PDFs' });
  }
});

export default router;
