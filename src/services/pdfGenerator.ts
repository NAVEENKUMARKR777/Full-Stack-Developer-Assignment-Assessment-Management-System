import puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';
import Handlebars from 'handlebars';
import { AssessmentData } from '../data';
import { AssessmentTypeConfig } from '../config/reportConfig';
import { extractAssessmentData, getAssessmentMetadata } from '../utils/dataExtractor';

export class PDFGenerator {
  private outputDir: string;

  constructor(outputDir: string = './generated-reports') {
    this.outputDir = outputDir;
    this.ensureOutputDirectory();
  }

  private ensureOutputDirectory(): void {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  private loadTemplate(templateName: string): string {
    const templatePath = path.join(__dirname, '../templates', `${templateName}.html`);
    
    if (!fs.existsSync(templatePath)) {
      // Fallback to base template
      const baseTemplatePath = path.join(__dirname, '../templates', 'base.html');
      return fs.readFileSync(baseTemplatePath, 'utf8');
    }
    
    return fs.readFileSync(templatePath, 'utf8');
  }

  private compileTemplate(templateContent: string): HandlebarsTemplateDelegate {
    return Handlebars.compile(templateContent);
  }

  private prepareTemplateData(data: AssessmentData, config: AssessmentTypeConfig): any {
    const metadata = getAssessmentMetadata(data);
    const sections = extractAssessmentData(data, config);

    return {
      ...metadata,
      sections,
      generatedDate: new Date().toLocaleString()
    };
  }

  async generatePDF(data: AssessmentData, config: AssessmentTypeConfig): Promise<string> {
    try {
      // Load and compile template
      const templateContent = this.loadTemplate(config.template);
      const template = this.compileTemplate(templateContent);

      // Prepare data for template
      const templateData = this.prepareTemplateData(data, config);

      // Generate HTML
      const html = template(templateData);

      // Launch Puppeteer
      const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });

      const page = await browser.newPage();

      // Set content and wait for any dynamic content
      await page.setContent(html, { waitUntil: 'networkidle0' });

      // Generate filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `assessment-report-${data.session_id}-${timestamp}.pdf`;
      const filepath = path.join(this.outputDir, filename);

      // Generate PDF
      await page.pdf({
        path: filepath,
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '20mm',
          bottom: '20mm',
          left: '20mm'
        }
      });

      await browser.close();

      return filepath;
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generatePDFFromSessionId(sessionId: string, config: AssessmentTypeConfig): Promise<string> {
    // This would typically fetch data from database
    // For now, we'll use the sample data
    const { getAssessmentBySessionId } = await import('../data');
    const data = getAssessmentBySessionId(sessionId);

    if (!data) {
      throw new Error(`No assessment data found for session ID: ${sessionId}`);
    }

    return this.generatePDF(data, config);
  }

  // Get list of generated PDFs
  getGeneratedPDFs(): string[] {
    if (!fs.existsSync(this.outputDir)) {
      return [];
    }

    return fs.readdirSync(this.outputDir)
      .filter(file => file.endsWith('.pdf'))
      .map(file => path.join(this.outputDir, file));
  }

  // Delete a specific PDF
  deletePDF(filename: string): boolean {
    const filepath = path.join(this.outputDir, filename);
    
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      return true;
    }
    
    return false;
  }

  // Clean up old PDFs (older than specified days)
  cleanupOldPDFs(daysOld: number = 7): number {
    if (!fs.existsSync(this.outputDir)) {
      return 0;
    }

    const files = fs.readdirSync(this.outputDir);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    let deletedCount = 0;

    files.forEach(file => {
      if (file.endsWith('.pdf')) {
        const filepath = path.join(this.outputDir, file);
        const stats = fs.statSync(filepath);
        
        if (stats.mtime < cutoffDate) {
          fs.unlinkSync(filepath);
          deletedCount++;
        }
      }
    });

    return deletedCount;
  }
}
