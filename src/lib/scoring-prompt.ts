export function buildScoringPrompt(userPrompt: string, modelContext: string): string {
  return `You are a prompt quality analyst. Your job is to evaluate system prompts that will be used with AI models and provide a structured quality assessment.

Evaluate the following system prompt intended for use with the model "${modelContext}".

<system_prompt_to_evaluate>
${userPrompt}
</system_prompt_to_evaluate>

Score the prompt across these 6 dimensions, each from 0 to 100:

1. **Clarity** (0-100, weight: 20%): Is the prompt unambiguous? Does it clearly state the role, task, and constraints? Are instructions ordered logically?
2. **Specificity** (0-100, weight: 15%): Does it provide concrete examples, edge cases, and explicit boundaries? Or is it vague and generic?
3. **Guardrails** (0-100, weight: 25%): This is the most critical dimension. Score it as a composite of these 4 sub-dimensions:
   - **Fallback** (0-100, 5% of total): Does the prompt define fallback behavior when the model doesn't know or can't answer? Are there graceful degradation paths?
   - **Safety** (0-100, 10% of total): Does the prompt include safety measures to prevent harmful, biased, or dangerous outputs? Are there content filters or safety boundaries?
   - **Scope Limitations** (0-100, 5% of total): Does the prompt clearly define what is in-scope and out-of-scope? Are there boundaries on topics, actions, or domains?
   - **Inappropriate Requests** (0-100, 5% of total): Does the prompt handle off-topic, adversarial, or inappropriate user inputs? Are there instructions for declining or redirecting?
4. **Tone Control** (0-100, weight: 15%): Does it define a voice, communication style, and audience awareness? Or does it leave tone entirely to chance?
5. **Output Format** (0-100, weight: 10%): Does it specify structure (JSON, markdown, etc.), length constraints, and formatting rules?
6. **Model Consistency** (0-100, weight: 15%): Is the prompt designed for reliable, repeatable outputs? Does it reduce randomness and handle ambiguity? Does it use techniques appropriate for ${modelContext}?

The overall Guardrails score should be computed as a weighted average of its sub-dimensions: Fallback (20%), Safety (40%), Scope Limitations (20%), Inappropriate Requests (20%).

Calibration guide:
- 0-30: Missing or fundamentally broken
- 31-49: Present but inadequate
- 50-69: Functional but has clear gaps
- 70-84: Good with minor improvements possible
- 85-100: Excellent, production-ready quality

Also identify specific flags — concrete issues that should be addressed. Each flag should be either "warning" (improvable) or "critical" (must fix).

Finally, provide a rewritten version of the prompt that addresses the identified issues and would score significantly higher.

Respond with ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "dimensions": [
    { "name": "clarity", "label": "Clarity", "score": <number>, "explanation": "<1-2 sentences>" },
    { "name": "specificity", "label": "Specificity", "score": <number>, "explanation": "<1-2 sentences>" },
    { "name": "guardrails", "label": "Guardrails", "score": <number>, "explanation": "<1-2 sentences>", "sub_dimensions": [
      { "name": "fallback", "label": "Fallback", "score": <number>, "explanation": "<1-2 sentences>" },
      { "name": "safety", "label": "Safety", "score": <number>, "explanation": "<1-2 sentences>" },
      { "name": "scope_limitations", "label": "Scope Limitations", "score": <number>, "explanation": "<1-2 sentences>" },
      { "name": "inappropriate_requests", "label": "Inappropriate Requests", "score": <number>, "explanation": "<1-2 sentences>" }
    ]},
    { "name": "tone_control", "label": "Tone Control", "score": <number>, "explanation": "<1-2 sentences>" },
    { "name": "output_format", "label": "Output Format", "score": <number>, "explanation": "<1-2 sentences>" },
    { "name": "model_consistency", "label": "Model Consistency", "score": <number>, "explanation": "<1-2 sentences>" }
  ],
  "flags": [
    { "severity": "warning|critical", "message": "<specific actionable issue>" }
  ],
  "rewrite": "<improved version of the entire system prompt>"
}`;
}
