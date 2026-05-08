'use server';
/**
 * @fileOverview An AI agent that provides creative suggestions or elaborations for a given idea.
 *
 * - aiSuggestIdeaElaboration - A function that handles the idea elaboration process.
 * - AISuggestIdeaElaborationInput - The input type for the aiSuggestIdeaElaboration function.
 * - AISuggestIdeaElaborationOutput - The return type for the aiSuggestIdeaElaboration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AISuggestIdeaElaborationInputSchema = z.object({
  idea: z.string().describe('The user-provided idea to elaborate on.'),
});
export type AISuggestIdeaElaborationInput = z.infer<typeof AISuggestIdeaElaborationInputSchema>;

const AISuggestIdeaElaborationOutputSchema = z.object({
  suggestions: z.string().describe('Creative suggestions or elaborations for the provided idea.'),
});
export type AISuggestIdeaElaborationOutput = z.infer<typeof AISuggestIdeaElaborationOutputSchema>;

export async function aiSuggestIdeaElaboration(
  input: AISuggestIdeaElaborationInput
): Promise<AISuggestIdeaElaborationOutput> {
  return aiSuggestIdeaElaborationFlow(input);
}

const aiSuggestIdeaElaborationPrompt = ai.definePrompt({
  name: 'aiSuggestIdeaElaborationPrompt',
  input: {schema: AISuggestIdeaElaborationInputSchema},
  output: {schema: AISuggestIdeaElaborationOutputSchema},
  prompt: `You are a creative assistant specialized in generating suggestions and elaborations for ideas.

Your task is to take a user's initial idea and provide insightful, creative, and actionable suggestions to help develop it further. Think outside the box and offer different perspectives, potential applications, or ways to enhance the idea.

User's Idea: {{{idea}}}

Provide your suggestions and elaborations in a clear, concise, and helpful manner.`,
});

const aiSuggestIdeaElaborationFlow = ai.defineFlow(
  {
    name: 'aiSuggestIdeaElaborationFlow',
    inputSchema: AISuggestIdeaElaborationInputSchema,
    outputSchema: AISuggestIdeaElaborationOutputSchema,
  },
  async input => {
    const {output} = await aiSuggestIdeaElaborationPrompt(input);
    return output!;
  }
);
