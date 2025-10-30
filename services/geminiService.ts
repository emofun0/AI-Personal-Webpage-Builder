import { GoogleGenAI, Type } from "@google/genai";
import { WebsiteData, Experience, Project } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Please set it to use the Gemini API.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const websiteDataSchema = {
    type: Type.OBJECT,
    properties: {
        personalInfo: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING, description: "Full name of the person." },
                title: { type: Type.STRING, description: "Current job title or headline." },
                email: { type: Type.STRING, description: "Contact email address." },
                phone: { type: Type.STRING, description: "Contact phone number." },
                linkedin: { type: Type.STRING, description: "URL of the LinkedIn profile." },
                github: { type: Type.STRING, description: "URL of the GitHub profile." },
                location: { type: Type.STRING, description: "City and state, e.g., 'San Francisco, CA'." }
            },
            required: ["name", "title", "email"]
        },
        about: {
            type: Type.STRING,
            description: "A professional summary or about section, written in the first person."
        },
        experience: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    company: { type: Type.STRING },
                    role: { type: Type.STRING },
                    period: { type: Type.STRING, description: "e.g., 'June 2020 - Present'" },
                    description: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key responsibilities and achievements as bullet points." }
                },
                required: ["company", "role", "period", "description"]
            }
        },
        projects: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    technologies: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["name", "description", "technologies"]
            }
        },
        skills: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING, description: "e.g., 'Programming Languages', 'Frameworks & Libraries', 'Tools'" }
                },
                required: ["name", "category"]
            }
        },
        education: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    institution: { type: Type.STRING },
                    degree: { type: Type.STRING },
                    period: { type: Type.STRING }
                },
                required: ["institution", "degree", "period"]
            }
        }
    },
    required: ["personalInfo", "about", "experience", "projects", "skills", "education"]
};

export const generateSingleImage = async (prompt: string): Promise<string> => {
    const imageResponse = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '16:9',
        },
    });
    const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
};

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return {
      inlineData: {
        data: await base64EncodedDataPromise,
        mimeType: file.type,
      },
    };
}


const generateWebsiteAssets = async (parsedData: any, setLoadingMessage: (msg: string) => void): Promise<WebsiteData> => {
    const normalizeUrl = (url: string) => {
        if (!url || typeof url !== 'string') return '';
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
        }
        return `https://${url.trim()}`;
    };

    if (parsedData.personalInfo.linkedin) {
        parsedData.personalInfo.linkedin = normalizeUrl(parsedData.personalInfo.linkedin);
    }
    if (parsedData.personalInfo.github) {
        parsedData.personalInfo.github = normalizeUrl(parsedData.personalInfo.github);
    }

    const addIds = <T,>(arr: T[]): (T & { id: string })[] => (arr || []).map(item => ({ ...item, id: crypto.randomUUID() }));

    parsedData.experience = addIds(parsedData.experience);
    parsedData.projects = addIds(parsedData.projects);
    parsedData.skills = addIds(parsedData.skills);
    parsedData.education = addIds(parsedData.education);

    const sections = [
        { id: crypto.randomUUID(), type: 'about', title: 'About Me' },
        { id: crypto.randomUUID(), type: 'experience', title: 'Experience' },
        { id: crypto.randomUUID(), type: 'projects', title: 'Projects' },
        { id: crypto.randomUUID(), type: 'skills', title: 'Skills' },
        { id: crypto.randomUUID(), type: 'education', title: 'Education' },
        { id: crypto.randomUUID(), type: 'contact', title: 'Contact' },
    ];

    let finalData: WebsiteData = { ...parsedData, sections };

    const imageGenerationItems = [
        { item: { id: 'hero', description: `An abstract, professional background image representing a career as a ${parsedData.personalInfo.title}. Style: digital art, minimalist, elegant.` }, type: 'hero' },
        ...finalData.experience.map(item => ({ item, type: 'experience' })),
        ...finalData.projects.map(item => ({ item, type: 'project' }))
    ];

    setLoadingMessage(`Generating image prompts...`);

    const imageGenerationPromises = imageGenerationItems.map(async (genItem) => {
        const { item, type } = genItem;
        const description = type === 'experience'
            ? `${(item as Experience).role} at ${(item as Experience).company}`
            : type === 'project'
            ? `${(item as Project).name}: ${(item as Project).description}`
            : (item as any).description;
        
        const imagePromptResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Based on the following description, create a short, visually descriptive prompt for an AI image generator (imagen-4.0-generate-001). The prompt should be abstract, professional, and visually stunning, suitable for a personal portfolio website cover image. Avoid text and human figures. Focus on concepts and metaphors. Style: digital art, vibrant, dynamic, modern, abstract illustration.

            Description: "${description}"`,
        });
        
        const imagePrompt = imagePromptResponse.text.trim();
        (item as any).imagePrompt = imagePrompt;
    });

    await Promise.all(imageGenerationPromises);

    const totalImages = imageGenerationItems.length;
    let completedCount = 0;
    setLoadingMessage(`Generating images... (0/${totalImages})`);

    const imagePromises = imageGenerationItems.map(async ({ item }) => {
         const imageResponse = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: (item as any).imagePrompt!,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '16:9',
            },
        });
        
        const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;

        completedCount++;
        setLoadingMessage(`Generating images... (${completedCount}/${totalImages})`);

        return { id: item.id, imageUrl: imageUrl, imagePrompt: (item as any).imagePrompt };
    });

    const generatedImages = await Promise.all(imagePromises);
    const imageUrlMap = new Map(generatedImages.map(img => [img.id, { url: img.imageUrl, prompt: img.imagePrompt }]));

    const heroImageInfo = imageUrlMap.get('hero');
    if(heroImageInfo) {
        finalData.heroImageUrl = heroImageInfo.url;
        finalData.heroImagePrompt = heroImageInfo.prompt;
    }

    finalData.experience.forEach(exp => {
        if(imageUrlMap.has(exp.id)) {
            const img = imageUrlMap.get(exp.id)!;
            exp.imageUrl = img.url;
            exp.imagePrompt = img.prompt;
        }
    });
    finalData.projects.forEach(proj => {
        if(imageUrlMap.has(proj.id)) {
            const img = imageUrlMap.get(proj.id)!;
            proj.imageUrl = img.url;
            proj.imagePrompt = img.prompt;
        }
    });

    return finalData;
};

export const parseResumeFromText = async (resumeText: string, setLoadingMessage: (msg: string) => void): Promise<WebsiteData> => {
    setLoadingMessage("Parsing your resume with Gemini...");
    
    const prompt = `Parse the following resume text into a structured JSON object. The JSON object must adhere to the provided schema. Extract personal information, a professional summary, work experience, projects, skills, and education. Ensure all fields are filled accurately based on the text.

    Resume Text:
    ---
    ${resumeText}
    ---
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: websiteDataSchema,
        },
    });

    const parsedData = JSON.parse(response.text);
    return generateWebsiteAssets(parsedData, setLoadingMessage);
};

export const parseResumeFromFile = async (resumeFile: File, setLoadingMessage: (msg: string) => void): Promise<WebsiteData> => {
    setLoadingMessage("Reading and parsing your file with Gemini...");

    const filePart = await fileToGenerativePart(resumeFile);

    const prompt = `Parse the resume from the attached file into a structured JSON object. The JSON object must adhere to the provided schema. Extract personal information, a professional summary, work experience, projects, skills, and education. Ensure all fields are filled accurately based on the file content.`;
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: { parts: [{text: prompt}, filePart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: websiteDataSchema,
        },
    });

    const parsedData = JSON.parse(response.text);
    return generateWebsiteAssets(parsedData, setLoadingMessage);
}