export enum Language {
    EN = 'en-IN',
    HI = 'hi-IN',
    ML = 'ml-IN',
    TE = 'te-IN',
}

export interface Message {
    id: number;
    sender: 'user' | 'ai';
    text: string;
    image?: string; // URL for the image
    feedback?: 'up' | 'down' | null;
}