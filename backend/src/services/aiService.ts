import OpenAI from 'openai';
import { AIError } from '../utils/errors';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface WorkoutGenerationContext {
  userProfile: {
    age?: number;
    gender?: string;
    height?: number;
    weight?: number;
    fitnessLevel: string;
    goals: string[];
    activityLevel: string;
    medicalConditions: string[];
    injuries: string[];
  };
  preferences: {
    equipmentAvailable: string[];
    workoutDuration: number;
    workoutDaysPerWeek: number;
  };
  workoutHistory: Array<{
    name: string;
    duration: number;
    rating?: number;
    completedAt: string;
  }>;
  request?: {
    duration?: number;
    muscleGroups?: string[];
    equipment?: string[];
    difficulty?: string;
    goals?: string[];
  };
}

export interface NutritionGenerationContext {
  userProfile: {
    age?: number;
    gender?: string;
    height?: number;
    weight?: number;
    activityLevel: string;
    goals: string[];
  };
  preferences: {
    dietaryRestrictions: string[];
    allergies: string[];
    cuisinePreferences: string[];
    budgetPerWeek?: number;
  };
  nutritionHistory: Array<{
    date: string;
    totalCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFat: number;
  }>;
  request?: {
    targetCalories?: number;
    dietaryRestrictions?: string[];
    preferences?: string[];
  };
}

export interface CoachingContext {
  userProfile: any;
  workoutHistory: any[];
  nutritionHistory: any[];
  progressData: any;
  goals: any[];
  recentChats: Array<{
    message: string;
    response: string;
    timestamp: string;
  }>;
}

/**
 * Generate a personalized workout plan using AI
 */
export const generateWorkoutPlan = async (context: WorkoutGenerationContext): Promise<string> => {
  try {
    const prompt = createWorkoutGenerationPrompt(context);
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are an expert fitness coach and personal trainer. Generate personalized workout plans based on user profiles, preferences, and goals. Always provide safe, effective, and progressive workouts.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || 'Unable to generate workout plan';
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new AIError('Failed to generate workout plan');
  }
};

/**
 * Generate a personalized meal plan using AI
 */
export const generateMealPlan = async (context: NutritionGenerationContext): Promise<string> => {
  try {
    const prompt = createNutritionGenerationPrompt(context);
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are an expert nutritionist and dietitian. Generate personalized meal plans based on user profiles, dietary restrictions, and nutritional goals. Always provide balanced, healthy, and practical meal suggestions.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || 'Unable to generate meal plan';
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new AIError('Failed to generate meal plan');
  }
};

/**
 * Generate AI coaching response
 */
export const generateCoachingResponse = async (
  message: string,
  context: CoachingContext
): Promise<string> => {
  try {
    const prompt = createCoachingPrompt(message, context);
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are an AI fitness coach assistant. Provide helpful, motivational, and educational responses to user questions about fitness, nutrition, and health. Be encouraging, professional, and personalized in your responses.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.8,
    });

    return completion.choices[0]?.message?.content || 'I apologize, but I cannot provide a response at the moment.';
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new AIError('Failed to generate coaching response');
  }
};

/**
 * Generate AI recommendations based on user data
 */
export const generateRecommendations = async (
  type: 'WORKOUT' | 'NUTRITION' | 'MOTIVATION' | 'FORM_CORRECTION' | 'PROGRESS_ANALYSIS',
  context: CoachingContext
): Promise<string> => {
  try {
    const prompt = createRecommendationPrompt(type, context);
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are an AI fitness coach assistant. Provide personalized recommendations based on user data and goals. Be specific, actionable, and encouraging.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 800,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || 'Unable to generate recommendations';
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new AIError('Failed to generate recommendations');
  }
};

/**
 * Analyze workout form (placeholder for future video analysis)
 */
export const analyzeWorkoutForm = async (videoUrl: string): Promise<string> => {
  try {
    // This is a placeholder for future video analysis using OpenAI's vision capabilities
    const completion = await openai.chat.completions.create({
      model: "gpt-4-vision-preview",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this workout video and provide form correction suggestions. Focus on safety, proper technique, and areas for improvement."
            },
            {
              type: "image_url",
              image_url: {
                url: videoUrl
              }
            }
          ]
        }
      ],
      max_tokens: 500,
    });

    return completion.choices[0]?.message?.content || 'Unable to analyze workout form';
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new AIError('Failed to analyze workout form');
  }
};

// Helper functions to create prompts
const createWorkoutGenerationPrompt = (context: WorkoutGenerationContext): string => {
  const { userProfile, preferences, workoutHistory, request } = context;
  
  return `
Generate a personalized workout plan for the following user:

User Profile:
- Age: ${userProfile.age || 'Not specified'}
- Gender: ${userProfile.gender || 'Not specified'}
- Height: ${userProfile.height || 'Not specified'} cm
- Weight: ${userProfile.weight || 'Not specified'} kg
- Fitness Level: ${userProfile.fitnessLevel}
- Goals: ${userProfile.goals.join(', ')}
- Activity Level: ${userProfile.activityLevel}
- Medical Conditions: ${userProfile.medicalConditions.join(', ') || 'None'}
- Injuries: ${userProfile.injuries.join(', ') || 'None'}

Preferences:
- Available Equipment: ${preferences.equipmentAvailable.join(', ')}
- Preferred Workout Duration: ${preferences.workoutDuration} minutes
- Workout Days Per Week: ${preferences.workoutDaysPerWeek}

Recent Workout History:
${workoutHistory.map(w => `- ${w.name} (${w.duration} min, Rating: ${w.rating || 'N/A'})`).join('\n')}

Specific Request:
- Duration: ${request?.duration || preferences.workoutDuration} minutes
- Target Muscle Groups: ${request?.muscleGroups?.join(', ') || 'Full body'}
- Equipment: ${request?.equipment?.join(', ') || 'Available equipment'}
- Difficulty: ${request?.difficulty || userProfile.fitnessLevel}
- Goals: ${request?.goals?.join(', ') || userProfile.goals.join(', ')}

Please provide:
1. A structured workout plan with exercises, sets, reps, and rest periods
2. Modifications for any injuries or limitations
3. Progression suggestions
4. Safety tips and form cues
5. Estimated calorie burn
6. Alternative exercises if needed

Format the response in a clear, structured manner that can be easily parsed and displayed in a fitness app.
`;
};

const createNutritionGenerationPrompt = (context: NutritionGenerationContext): string => {
  const { userProfile, preferences, nutritionHistory, request } = context;
  
  return `
Generate a personalized meal plan for the following user:

User Profile:
- Age: ${userProfile.age || 'Not specified'}
- Gender: ${userProfile.gender || 'Not specified'}
- Height: ${userProfile.height || 'Not specified'} cm
- Weight: ${userProfile.weight || 'Not specified'} kg
- Activity Level: ${userProfile.activityLevel}
- Goals: ${userProfile.goals.join(', ')}

Preferences:
- Dietary Restrictions: ${preferences.dietaryRestrictions.join(', ') || 'None'}
- Allergies: ${preferences.allergies.join(', ') || 'None'}
- Cuisine Preferences: ${preferences.cuisinePreferences.join(', ') || 'Any'}
- Budget: ${preferences.budgetPerWeek ? `$${preferences.budgetPerWeek}/week` : 'Not specified'}

Nutrition History (Last 7 days average):
- Calories: ${nutritionHistory.length > 0 ? (nutritionHistory.reduce((sum, day) => sum + day.totalCalories, 0) / nutritionHistory.length).toFixed(0) : 'Not available'}
- Protein: ${nutritionHistory.length > 0 ? (nutritionHistory.reduce((sum, day) => sum + day.totalProtein, 0) / nutritionHistory.length).toFixed(0) : 'Not available'}g
- Carbs: ${nutritionHistory.length > 0 ? (nutritionHistory.reduce((sum, day) => sum + day.totalCarbs, 0) / nutritionHistory.length).toFixed(0) : 'Not available'}g
- Fat: ${nutritionHistory.length > 0 ? (nutritionHistory.reduce((sum, day) => sum + day.totalFat, 0) / nutritionHistory.length).toFixed(0) : 'Not available'}g

Specific Request:
- Target Calories: ${request?.targetCalories || 'Based on goals'}
- Dietary Restrictions: ${request?.dietaryRestrictions?.join(', ') || preferences.dietaryRestrictions.join(', ')}
- Preferences: ${request?.preferences?.join(', ') || preferences.cuisinePreferences.join(', ')}

Please provide:
1. A complete meal plan with breakfast, lunch, dinner, and snacks
2. Nutritional breakdown for each meal
3. Shopping list with quantities
4. Meal prep suggestions
5. Recipe modifications for dietary restrictions
6. Tips for staying on track

Format the response in a clear, structured manner that can be easily parsed and displayed in a nutrition app.
`;
};

const createCoachingPrompt = (message: string, context: CoachingContext): string => {
  const { userProfile, workoutHistory, nutritionHistory, progressData, goals, recentChats } = context;
  
  return `
You are an AI fitness coach assistant. Respond to the user's message with personalized, helpful advice.

User Context:
- Profile: ${JSON.stringify(userProfile)}
- Recent Workouts: ${workoutHistory.length} workouts in the last 30 days
- Nutrition Tracking: ${nutritionHistory.length} days tracked
- Current Goals: ${goals.map(g => g.title).join(', ')}
- Progress: ${JSON.stringify(progressData)}

Recent Conversation History:
${recentChats.map(chat => `User: ${chat.message}\nCoach: ${chat.response}`).join('\n\n')}

Current Message: ${message}

Please provide a helpful, motivational, and educational response that:
1. Addresses the user's specific question or concern
2. Takes into account their profile, goals, and progress
3. Provides actionable advice when appropriate
4. Maintains a supportive and encouraging tone
5. References their recent activity and progress when relevant

Keep the response concise but comprehensive.
`;
};

const createRecommendationPrompt = (type: string, context: CoachingContext): string => {
  const { userProfile, workoutHistory, nutritionHistory, progressData, goals } = context;
  
  const basePrompt = `
Generate ${type.toLowerCase()} recommendations for the following user:

User Context:
- Profile: ${JSON.stringify(userProfile)}
- Recent Workouts: ${workoutHistory.length} workouts in the last 30 days
- Nutrition Tracking: ${nutritionHistory.length} days tracked
- Current Goals: ${goals.map(g => g.title).join(', ')}
- Progress: ${JSON.stringify(progressData)}
`;

  switch (type) {
    case 'WORKOUT':
      return basePrompt + `
Focus on:
- Workout variety and progression
- Exercise selection based on goals and equipment
- Recovery and rest recommendations
- Form improvement suggestions
- Motivation strategies
`;
    case 'NUTRITION':
      return basePrompt + `
Focus on:
- Meal timing and frequency
- Macro and micronutrient balance
- Hydration recommendations
- Supplement suggestions (if appropriate)
- Eating habits and behavior
`;
    case 'MOTIVATION':
      return basePrompt + `
Focus on:
- Goal setting and achievement strategies
- Overcoming plateaus
- Building consistency
- Mental health and stress management
- Celebrating progress
`;
    case 'FORM_CORRECTION':
      return basePrompt + `
Focus on:
- Common form mistakes to avoid
- Proper technique for key exercises
- Injury prevention strategies
- Mobility and flexibility work
- Progressive overload principles
`;
    case 'PROGRESS_ANALYSIS':
      return basePrompt + `
Focus on:
- Data interpretation and trends
- Goal progress assessment
- Adjustment recommendations
- Success factors and areas for improvement
- Next steps and planning
`;
    default:
      return basePrompt + 'Provide general fitness and wellness recommendations.';
  }
};