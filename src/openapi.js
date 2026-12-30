import { SCHEMA } from './triage.js';

const problem = description => ({
  description,
  content: { 'application/json': { schema: { type: 'object', properties: { error: { type: 'object', properties: { code: { type: 'string' }, message: { type: 'string' } } } } } } }
});

export const openapi = {
  openapi: '3.1.0',
  info: { title: 'Ticket triage API', version: '1.0.0', description: 'Turns a support message in Dutch, French or English into a category, a priority and a short summary.' },
  paths: {
    '/triage': {
      post: {
        summary: 'Sort one support message',
        requestBody: {
          required: true,
          content: { 'application/json': {
            schema: { type: 'object', required: ['text'], properties: { text: { type: 'string', minLength: 10, maxLength: 2000 } } },
            example: { text: 'Sinds vanochtend kan niemand op de tweede verdieping nog op het wifi-netwerk.' }
          } }
        },
        responses: {
          200: {
            description: 'The sorted message',
            content: { 'application/json': { schema: { ...SCHEMA, properties: { ...SCHEMA.properties, model: { type: 'string' } } } } }
          },
          400: problem('The body is not valid JSON'),
          413: problem('The body is too large'),
          415: problem('The content-type is not application/json'),
          422: problem('The text is missing, too short or too long'),
          429: problem('More than 10 requests in a minute'),
          502: problem('The model answer failed validation'),
          503: problem('The model is unavailable or the daily quota is used up')
        }
      }
    }
  }
};
