/**
 * Communication Service for SA24 CareFlow
 * Handles Email (via Backend Brevo Service) and SMS (via Android Gateway)
 */
import api from './api';

export type EmailType = 'billing' | 'opas' | 'general' | 'clinical' | 'order';

export interface EmailParams {
  to: string;
  subject: string;
  htmlContent: string;
  type: EmailType;
  attachments?: { name: string; content: string }[]; // base64
}

export const communicationService = {
  /**
   * Envoi d'un email via le backend
   */
  sendEmail: async (params: EmailParams) => {
    try {
      console.log(`[Email Service] Sending ${params.type} email to ${params.to}...`);
      const response = await api.post('/email/send', params);
      return response.data;
    } catch (error: any) {
      console.error('[Email Service] Error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Envoi d'un SMS via la passerelle Android (Gratuit)
   */
  sendSMS: async (to: string, message: string) => {
    console.log(`[SMS GATEWAY] Envoi de SMS vers ${to}...`);
    console.log(`[SMS CONTENT] ${message}`);
    
    // Pour l'instant, simule un appel vers la passerelle configurée sur le téléphone
    try {
      // Si une API réelle était connectée à l'app Android :
      // await axios.post(GATEWAY_URL, { to, message, deviceId: '...' });
      return { success: true, message: 'SMS transmis à la passerelle Android' };
    } catch (error) {
      return { success: false, message: 'Erreur lors de la transmission SMS' };
    }
  },

  /**
   * Helpers pour types spécifiques demandés par l'utilisateur
   */
  sendInvoice: (to: string, invoiceId: string, html: string, pdfBase64?: string) => {
    return communicationService.sendEmail({
      to,
      subject: `Facture SA24 - ${invoiceId}`,
      htmlContent: html,
      type: 'billing',
      attachments: pdfBase64 ? [{ name: `Facture_${invoiceId}.pdf`, content: pdfBase64 }] : []
    });
  },

  sendOPAS: (to: string, patientName: string, html: string, pdfBase64?: string) => {
    return communicationService.sendEmail({
      to,
      subject: `Mandat OPAS - ${patientName}`,
      htmlContent: html,
      type: 'opas',
      attachments: pdfBase64 ? [{ name: `Mandat_OPAS_${patientName}.pdf`, content: pdfBase64 }] : []
    });
  },

  sendGeneralInfo: (to: string, subject: string, html: string) => {
    return communicationService.sendEmail({
      to,
      subject,
      htmlContent: html,
      type: 'general'
    });
  },

  sendClinicalInfo: (to: string, subject: string, html: string) => {
    return communicationService.sendEmail({
      to,
      subject,
      htmlContent: html,
      type: 'clinical'
    });
  },

  sendPatientOrder: (to: string, orderId: string, html: string) => {
    return communicationService.sendEmail({
      to,
      subject: `Commande Patient - ${orderId}`,
      htmlContent: html,
      type: 'order'
    });
  }
};
