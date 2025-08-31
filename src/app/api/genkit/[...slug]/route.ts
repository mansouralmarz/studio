
import {defineHttpHandler} from '@genkit-ai/next';
import {ai} from '@/ai/genkit';
import '@/ai/dev';

export const {GET, POST} = defineHttpHandler(ai);
