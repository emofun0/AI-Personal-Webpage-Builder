import React, { useState, useRef, useEffect } from 'react';
import { WebsiteData, Theme, Experience, Project, Skill, Education, Section, PersonalInfo } from '../types';
import { EditIcon, LinkIcon, TrashIcon, PlusIcon, GripVerticalIcon, ReGenerateIcon, UploadIcon, XIcon } from './icons';
import useAnimateOnScroll from '../hooks/useAnimateOnScroll';
import { generateSingleImage } from '../services/geminiService';
import InputModal from './InputModal';

// EditableText Component
interface EditableTextProps {
    value: string;
    onChange: (newValue: string) => void;
    isEditing: boolean;
    className?: string;
    as?: 'p' | 'h1' | 'h2' | 'h3' | 'span' | 'li' | 'a';
    [key: string]: any;
}

const EditableText: React.FC<EditableTextProps> = ({ value, onChange, isEditing, className = '', as: Component = 'p', ...rest }) => {
    const [isFocused, setIsFocused] = useState(false);
    const [currentValue, setCurrentValue] = useState(value);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const autoResize = () => {
        const el = textareaRef.current;
        if (el) {
            el.style.height = 'auto';
            el.style.height = `${el.scrollHeight}px`;
        }
    };

    useEffect(() => {
        setCurrentValue(value);
    }, [value]);

    // Resize when component becomes editable or its value changes from props
    useEffect(() => {
        if (isEditing) {
            // Defer resizing to next tick to ensure browser has updated layout
            const timer = setTimeout(autoResize, 0);
            return () => clearTimeout(timer);
        }
    }, [isEditing, value]);
    
    const handleLocalChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setCurrentValue(e.target.value);
    };

    const handleBlur = () => {
        if(currentValue !== value) {
            onChange(currentValue);
        }
        setIsFocused(false);
    };

    if (isEditing) {
        return (
            <div className={`relative ${isFocused ? 'z-10' : ''}`}>
                <textarea
                    ref={textareaRef}
                    value={currentValue} 
                    onChange={handleLocalChange}
                    onBlur={handleBlur}
                    onFocus={() => {
                        setIsFocused(true);
                        autoResize();
                    }}
                    onInput={autoResize}
                    className={`${className} bg-white/20 rounded-md p-1 -m-1 w-full resize-none overflow-hidden block`}
                    rows={1}
                />
            </div>
        );
    }
    return <Component className={className} {...rest}>{value}</Component>;
};


const AnimatedSection: React.FC<{children: React.ReactNode, className?: string, delay?: number, isAnimated: boolean}> = ({ children, className = '', delay = 0, isAnimated }) => {
    const ref = useRef<HTMLDivElement>(null);
    const isVisible = useAnimateOnScroll(ref);
    return (
        <div 
            ref={ref} 
            className={`transition-all duration-700 ease-out ${className} ${isAnimated ? (isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8') : 'opacity-100 translate-y-0'}`}
            style={{ transitionDelay: isAnimated ? `${delay}ms` : '0ms' }}
        >
            {children}
        </div>
    );
}

// Section Components
type EditableItem = Experience | Project | { id: 'hero', imageUrl?: string, imagePrompt?: string };
type ItemType = 'experience' | 'project' | 'hero';

interface ComponentProps {
    data: WebsiteData;
    setData: React.Dispatch<React.SetStateAction<WebsiteData | null>>;
    isEditing: boolean;
    theme: Theme;
    onImageEdit?: (item: EditableItem, type: ItemType) => void;
    openInputModal: (config: Omit<React.ComponentProps<typeof InputModal>, 'isOpen' | 'onClose'>) => void;
}

const HeroSection: React.FC<ComponentProps> = ({ data, setData, isEditing, theme, onImageEdit }) => {
    const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
        setData(prev => prev ? ({ ...prev, personalInfo: { ...prev.personalInfo, [field]: value }}) : null);
    };

    return (
        <header className={`min-h-screen flex items-center justify-center text-center p-8 relative overflow-hidden ${theme.textPrimary} group`}>
            <div className="absolute inset-0 bg-gray-900 opacity-50 z-0"></div>
            <div 
                className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                style={{backgroundImage: `url('${data.heroImageUrl}')`, filter: 'blur(4px)'}}
            ></div>
            {isEditing && (
                <button 
                    onClick={() => onImageEdit?.({ id: 'hero', imageUrl: data.heroImageUrl, imagePrompt: data.heroImagePrompt }, 'hero')}
                    className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full z-20 flex items-center gap-2 opacity-50 group-hover:opacity-100 transition-opacity"
                >
                    <EditIcon className="w-5 h-5" /> Edit Background
                </button>
            )}
            <div className="z-10 bg-black/30 backdrop-blur-sm p-10 rounded-xl">
                <EditableText as="h1" value={data.personalInfo.name} onChange={(val) => updatePersonalInfo('name', val)} isEditing={isEditing} className="text-6xl md:text-8xl font-bold tracking-tight" />
                <EditableText as="h2" value={data.personalInfo.title} onChange={(val) => updatePersonalInfo('title', val)} isEditing={isEditing} className={`text-2xl md:text-3xl font-light mt-4 ${theme.accent}`} />
            </div>
        </header>
    );
};

// FIX: Added `& { isAnimated: boolean }` to the component's props type to correctly handle the `isAnimated` prop.
const AboutSection: React.FC<ComponentProps & { isAnimated: boolean }> = ({ data, setData, isEditing, theme, isAnimated }) => {
    return (
        <AnimatedSection isAnimated={isAnimated}>
            <EditableText as="p" value={data.about} onChange={(val) => setData(prev => prev ? ({ ...prev, about: val }) : null)} isEditing={isEditing} className={`text-xl md:text-2xl leading-relaxed ${theme.textSecondary}`} />
        </AnimatedSection>
    );
};

const ExperienceSection: React.FC<ComponentProps & { isAnimated: boolean }> = ({ data, setData, isEditing, theme, onImageEdit, openInputModal, isAnimated }) => {
     const updateItem = (id: string, field: keyof Experience, value: string | string[]) => {
        setData(prev => {
            if (!prev) return null;
            const newExp = prev.experience.map(item => item.id === id ? { ...item, [field]: value } : item);
            return { ...prev, experience: newExp };
        });
    };
    const removeItem = (id: string) => {
        setData(prev => prev ? ({ ...prev, experience: prev.experience.filter(item => item.id !== id)}) : null);
    }
    const addItem = () => {
        const newItem: Experience = { id: crypto.randomUUID(), company: "New Company", role: "New Role", period: "Year - Year", description: ["New description."], imageUrl: `https://picsum.photos/seed/${crypto.randomUUID()}/1600/900` };
        setData(prev => prev ? ({...prev, experience: [...prev.experience, newItem]}) : null);
    }
    const handleLink = (exp: Experience) => {
        openInputModal({
            title: 'Add/Edit Link',
            label: 'URL',
            initialValue: exp.link || 'https://',
            onSubmit: (url) => {
                if(url) updateItem(exp.id, 'link', url)
            }
        });
    }

    const CardWrapper = ({ exp, children }: {exp: Experience, children: React.ReactNode}) => {
        if (!isEditing && exp.link) {
            return <a href={exp.link} target="_blank" rel="noopener noreferrer">{children}</a>
        }
        return <>{children}</>
    }

    return (
        <div className="space-y-12 relative">
             {isEditing && (
                <button onClick={addItem} className={`absolute -top-12 right-0 ${theme.primary} text-white p-2 rounded-full z-20`}>
                    <PlusIcon className="w-6 h-6"/>
                </button>
            )}
            {data.experience.map((exp, index) => (
                <AnimatedSection key={exp.id} delay={index * 150} isAnimated={isAnimated}>
                    <CardWrapper exp={exp}>
                        <div className={`flex flex-col md:flex-row gap-8 rounded-xl overflow-hidden relative group ${theme.cardBg} p-6`}>
                            {isEditing && (
                                <div className="absolute top-2 right-2 flex gap-2 z-20">
                                    <button onClick={() => handleLink(exp)} title="Add/Edit Link" className="bg-blue-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><LinkIcon className="w-4 h-4"/></button>
                                    <button onClick={() => removeItem(exp.id)} title="Delete Item" className="bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-4 h-4" /></button>
                                </div>
                            )}
                            <div 
                                className="w-full md:w-1/3 h-64 bg-cover bg-center rounded-lg cursor-pointer"
                                style={{backgroundImage: `url(${exp.imageUrl})`}}
                                onClick={() => isEditing && onImageEdit?.(exp, 'experience')}
                            ></div>
                            <div className="md:w-2/3">
                                <EditableText as="h3" value={exp.role} onChange={(val) => updateItem(exp.id, 'role', val)} isEditing={isEditing} className={`text-2xl font-bold ${theme.accent}`} />
                                <EditableText as="p" value={exp.company} onChange={(val) => updateItem(exp.id, 'company', val)} isEditing={isEditing} className={`text-lg font-semibold ${theme.textPrimary} mt-1`} />
                                <EditableText as="p" value={exp.period} onChange={(val) => updateItem(exp.id, 'period', val)} isEditing={isEditing} className={`${theme.textSecondary} mb-4 text-sm`} />
                                <ul className="list-disc list-inside space-y-2">
                                    {exp.description.map((desc, i) => (
                                        <EditableText as="li" key={i} value={desc} onChange={(val) => updateItem(exp.id, 'description', [...exp.description.slice(0,i), val, ...exp.description.slice(i+1)])} isEditing={isEditing} className={`${theme.textSecondary}`} />
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </CardWrapper>
                </AnimatedSection>
            ))}
        </div>
    );
};

const ProjectsSection: React.FC<ComponentProps & { isAnimated: boolean }> = ({ data, setData, isEditing, theme, onImageEdit, openInputModal, isAnimated }) => {
    const updateItem = (id: string, field: keyof Project, value: string | string[]) => {
        setData(prev => {
            if (!prev) return null;
            const newProj = prev.projects.map(item => item.id === id ? { ...item, [field]: value } : item);
            return { ...prev, projects: newProj };
        });
    };
    const removeItem = (id: string) => {
        setData(prev => prev ? ({ ...prev, projects: prev.projects.filter(item => item.id !== id)}) : null);
    }
     const addItem = () => {
        const newItem: Project = { id: crypto.randomUUID(), name: "New Project", description: "A brief description of this new project.", technologies: ["React", "AI"], imageUrl: `https://picsum.photos/seed/${crypto.randomUUID()}/1600/900` };
        setData(prev => prev ? ({...prev, projects: [...prev.projects, newItem]}) : null);
    }
    const handleLink = (proj: Project) => {
        openInputModal({
            title: 'Add/Edit Link',
            label: 'URL',
            initialValue: proj.link || 'https://',
            onSubmit: (url) => {
                if(url) updateItem(proj.id, 'link', url);
            }
        });
    }
    const addTech = (projectId: string) => {
        openInputModal({
            title: 'Add Technology',
            label: 'Technology Name',
            initialValue: '',
            onSubmit: (newTech) => {
                if(newTech && newTech.trim() !== '') {
                    setData(prev => {
                        if (!prev) return null;
                        const newProjects = prev.projects.map(p => {
                            if (p.id === projectId) {
                                return { ...p, technologies: [...p.technologies, newTech.trim()] };
                            }
                            return p;
                        });
                        return { ...prev, projects: newProjects };
                    });
                }
            }
        });
    };
    const removeTech = (projectId: string, techIndex: number) => {
        setData(prev => {
            if (!prev) return null;
            const newProjects = prev.projects.map(p => {
                if (p.id === projectId) {
                    const newTechs = p.technologies.filter((_, i) => i !== techIndex);
                    return { ...p, technologies: newTechs };
                }
                return p;
            });
            return { ...prev, projects: newProjects };
        });
    };

    const CardWrapper = ({ proj, children }: {proj: Project, children: React.ReactNode}) => {
        if (!isEditing && proj.link) {
            return <a href={proj.link} target="_blank" rel="noopener noreferrer" className="block h-full">{children}</a>
        }
        return <div className="h-full">{children}</div>
    }
    
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
             {isEditing && (
                <button onClick={addItem} className={`absolute -top-12 right-0 ${theme.primary} text-white p-2 rounded-full z-20`}>
                    <PlusIcon className="w-6 h-6"/>
                </button>
            )}
            {data.projects.map((proj, index) => (
                <AnimatedSection key={proj.id} delay={index * 150} isAnimated={isAnimated}>
                    <CardWrapper proj={proj}>
                        <div className={`rounded-xl overflow-hidden group relative ${theme.cardBg} h-full flex flex-col`}>
                            {isEditing && (
                                <div className="absolute top-2 right-2 flex gap-2 z-20">
                                    <button onClick={() => handleLink(proj)} title="Add/Edit Link" className="bg-blue-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><LinkIcon className="w-4 h-4"/></button>
                                    <button onClick={() => removeItem(proj.id)} title="Delete Item" className="bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-4 h-4" /></button>
                                </div>
                            )}
                             <div 
                                className="w-full h-64 bg-cover bg-center cursor-pointer"
                                style={{backgroundImage: `url(${proj.imageUrl})`}}
                                onClick={() => isEditing && onImageEdit?.(proj, 'project')}
                            ></div>
                            <div className="p-6 flex flex-col flex-grow">
                                <EditableText as="h3" value={proj.name} onChange={(val) => updateItem(proj.id, 'name', val)} isEditing={isEditing} className={`text-2xl font-bold ${theme.accent}`} />
                                <EditableText as="p" value={proj.description} onChange={(val) => updateItem(proj.id, 'description', val)} isEditing={isEditing} className={`${theme.textSecondary} mt-2 flex-grow`} />
                                <div className="mt-4 flex flex-wrap gap-2 items-center">
                                    {proj.technologies.map((tech, i) => (
                                        <div key={i} className="relative group/tech">
                                             <EditableText as="span" value={tech} onChange={(val) => updateItem(proj.id, 'technologies', [...proj.technologies.slice(0,i), val, ...proj.technologies.slice(i+1)])} isEditing={isEditing} className={`block px-3 py-1 text-sm rounded-full ${theme.secondary} ${theme.textPrimary}`} />
                                             {isEditing && (
                                                <button onClick={() => removeTech(proj.id, i)} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover/tech:opacity-100 transition-opacity">
                                                    <XIcon className="w-3 h-3"/>
                                                </button>
                                             )}
                                        </div>
                                    ))}
                                    {isEditing && (
                                        <button onClick={() => addTech(proj.id)} className={`flex items-center justify-center w-6 h-6 rounded-full ${theme.secondary} hover:bg-opacity-80`}>
                                            <PlusIcon className="w-4 h-4"/>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardWrapper>
                </AnimatedSection>
            ))}
        </div>
    );
};

const SkillsSection: React.FC<ComponentProps & { isAnimated: boolean }> = ({ data, setData, isEditing, theme, openInputModal, isAnimated }) => {
    const skillsByCategory = data.skills.reduce((acc, skill) => {
        (acc[skill.category] = acc[skill.category] || []).push(skill);
        return acc;
    }, {} as Record<string, Skill[]>);

    const updateSkill = (id: string, newName: string) => {
        setData(prev => prev ? ({ ...prev, skills: prev.skills.map(s => s.id === id ? {...s, name: newName} : s)}) : null);
    }
    const removeSkill = (id: string) => {
        setData(prev => prev ? ({ ...prev, skills: prev.skills.filter(s => s.id !== id)}) : null);
    }
    const addSkill = (category: string) => {
        openInputModal({
            title: `Add Skill to ${category}`,
            label: 'Skill Name',
            initialValue: '',
            onSubmit: (name) => {
                if(name && name.trim() !== '') {
                    const newSkill: Skill = { id: crypto.randomUUID(), name: name.trim(), category };
                    setData(prev => prev ? ({ ...prev, skills: [...prev.skills, newSkill]}) : null);
                }
            }
        });
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Object.entries(skillsByCategory).map(([category, skills], index) => (
                <AnimatedSection key={category} delay={index * 150} isAnimated={isAnimated}>
                    <div className={`${theme.cardBg} p-6 rounded-xl`}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className={`text-xl font-bold ${theme.accent}`}>{category}</h3>
                            {isEditing && (
                                <button onClick={() => addSkill(category)} className={`${theme.primary} text-white w-6 h-6 rounded-full flex items-center justify-center`}>
                                    <PlusIcon className="w-4 h-4"/>
                                </button>
                            )}
                        </div>
                        <ul className="space-y-2">
                           {skills.map(skill => (
                               <li key={skill.id} className={`${theme.textPrimary} flex items-center justify-between group/skill`}>
                                   <EditableText isEditing={isEditing} value={skill.name} onChange={(val) => updateSkill(skill.id, val)} />
                                   {isEditing && (
                                       <button onClick={() => removeSkill(skill.id)} className="text-red-500 opacity-0 group-hover/skill:opacity-100">
                                           <TrashIcon className="w-4 h-4"/>
                                       </button>
                                   )}
                               </li>
                           ))}
                        </ul>
                    </div>
                </AnimatedSection>
            ))}
        </div>
    );
}

const EducationSection: React.FC<ComponentProps & { isAnimated: boolean }> = ({ data, setData, isEditing, theme, isAnimated }) => {
    const updateItem = (id: string, field: keyof Education, value: string) => {
        setData(prev => prev ? ({ ...prev, education: prev.education.map(e => e.id === id ? {...e, [field]: value} : e) }) : null);
    }
    const removeItem = (id: string) => {
        setData(prev => prev ? ({ ...prev, education: prev.education.filter(e => e.id !== id)}) : null);
    }
    const addItem = () => {
        const newItem: Education = { id: crypto.randomUUID(), degree: "New Degree", institution: "New University", period: "Year - Year"};
        setData(prev => prev ? ({ ...prev, education: [...prev.education, newItem]}) : null);
    }

    return (
        <div className="space-y-6 relative">
            {isEditing && (
                <button onClick={addItem} className={`absolute -top-6 right-0 ${theme.primary} text-white p-2 rounded-full z-20`}>
                    <PlusIcon className="w-6 h-6"/>
                </button>
            )}
            {data.education.map((edu, index) => (
                <AnimatedSection key={edu.id} delay={index * 150} isAnimated={isAnimated}>
                    <div className={`${theme.cardBg} p-6 rounded-xl relative group/edu`}>
                         {isEditing && (
                            <button onClick={() => removeItem(edu.id)} className="absolute top-2 right-2 text-red-500 opacity-0 group-hover/edu:opacity-100">
                                <TrashIcon className="w-4 h-4"/>
                            </button>
                        )}
                        <EditableText as="h3" value={edu.degree} onChange={(val) => updateItem(edu.id, 'degree', val)} isEditing={isEditing} className={`text-xl font-bold ${theme.accent}`} />
                        <EditableText as="p" value={edu.institution} onChange={(val) => updateItem(edu.id, 'institution', val)} isEditing={isEditing} className={`${theme.textPrimary} font-semibold`} />
                        <EditableText as="p" value={edu.period} onChange={(val) => updateItem(edu.id, 'period', val)} isEditing={isEditing} className={`${theme.textSecondary}`} />
                    </div>
                </AnimatedSection>
            ))}
        </div>
    )
}

const ContactSection: React.FC<ComponentProps & { isAnimated: boolean }> = ({ data, setData, isEditing, theme, isAnimated }) => {
    const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
        setData(prev => prev ? ({ ...prev, personalInfo: { ...prev.personalInfo, [field]: value }}) : null);
    };

    return (
        <AnimatedSection className="text-center" isAnimated={isAnimated}>
            <p className={`${theme.textSecondary} text-xl mb-4`}>Feel free to reach out!</p>
            <EditableText value={data.personalInfo.email} onChange={(val) => updatePersonalInfo('email', val)} isEditing={isEditing} as="a" href={`mailto:${data.personalInfo.email}`} className={`text-2xl font-bold ${theme.accent} hover:underline`} />

            {isEditing ? (
                 <div className="mt-6 max-w-md mx-auto text-left space-y-4">
                    <div>
                        <label className={`${theme.textSecondary} text-sm font-bold`}>LinkedIn URL</label>
                        <EditableText value={data.personalInfo.linkedin} onChange={(val) => updatePersonalInfo('linkedin', val)} isEditing={isEditing} className={`${theme.textPrimary} text-lg p-1`} />
                    </div>
                     <div>
                        <label className={`${theme.textSecondary} text-sm font-bold`}>GitHub URL</label>
                        <EditableText value={data.personalInfo.github} onChange={(val) => updatePersonalInfo('github', val)} isEditing={isEditing} className={`${theme.textPrimary} text-lg p-1`} />
                    </div>
                 </div>
            ) : (
                <div className="flex justify-center gap-6 mt-6">
                    {data.personalInfo.linkedin && <a href={data.personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className={`${theme.textSecondary} hover:${theme.accent}`}>LinkedIn</a>}
                    {data.personalInfo.github && <a href={data.personalInfo.github} target="_blank" rel="noopener noreferrer" className={`${theme.textSecondary} hover:${theme.accent}`}>GitHub</a>}
                </div>
            )}
        </AnimatedSection>
    )
}

const SectionWrapper: React.FC<{
    title: string;
    isEditing: boolean;
    theme: Theme;
    children: React.ReactNode;
    onDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
    onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
}> = ({ title, isEditing, theme, children, onDragStart, onDragOver, onDrop }) => {
    return (
        <section 
            className={`py-20 px-4 md:px-8 max-w-5xl mx-auto relative group ${isEditing ? 'border-2 border-dashed border-gray-500 rounded-2xl my-4' : ''}`}
            draggable={isEditing}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDrop={onDrop}
        >
            {isEditing && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gray-600 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2 cursor-grab" draggable>
                    <GripVerticalIcon className="w-4 h-4"/>
                    {title}
                </div>
            )}
            <h2 className={`text-4xl font-bold mb-12 text-center ${theme.textPrimary}`}>{title}</h2>
            {children}
        </section>
    );
};


// Main Display Component
interface WebsiteDisplayProps {
  data: WebsiteData;
  setData: React.Dispatch<React.SetStateAction<WebsiteData | null>>;
  isEditing: boolean;
  theme: Theme;
}

const WebsiteDisplay: React.FC<WebsiteDisplayProps> = ({ data, setData, isEditing, theme }) => {
    const [draggedSection, setDraggedSection] = useState<Section | null>(null);
    const [editingImage, setEditingImage] = useState<{item: EditableItem, type: ItemType} | null>(null);
    const [isReGenerating, setIsReGenerating] = useState(false);
    const uploadInputRef = useRef<HTMLInputElement>(null);
    const [inputModalState, setInputModalState] = useState({ isOpen: false, title: '', label: '', initialValue: '', onSubmit: (value: string) => {} });

    const openInputModal = (config: Omit<typeof inputModalState, 'isOpen'>) => {
        setInputModalState({ ...config, isOpen: true });
    };

    const closeInputModal = () => {
        setInputModalState(prev => ({ ...prev, isOpen: false }));
    };


    const onDragStart = (e: React.DragEvent<HTMLDivElement>, section: Section) => {
        setDraggedSection(section);
        e.dataTransfer.effectAllowed = 'move';
    };

    const onDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();

    const onDrop = (e: React.DragEvent<HTMLDivElement>, targetSection: Section) => {
        e.preventDefault();
        if (!draggedSection || draggedSection.id === targetSection.id) return;
        setData(prevData => {
            if (!prevData) return null;
            const sections = [...prevData.sections];
            const draggedIndex = sections.findIndex(s => s.id === draggedSection.id);
            const targetIndex = sections.findIndex(s => s.id === targetSection.id);
            if (draggedIndex === -1 || targetIndex === -1) return prevData;
            const [removed] = sections.splice(draggedIndex, 1);
            sections.splice(targetIndex, 0, removed);
            return { ...prevData, sections };
        });
        setDraggedSection(null);
    };

    const updateItemImage = (id: string, type: ItemType, newImageUrl: string, newImagePrompt?: string) => {
        setData(prev => {
            if (!prev) return null;
            if (type === 'experience') {
                const newExp = prev.experience.map(item => item.id === id ? { ...item, imageUrl: newImageUrl, imagePrompt: newImagePrompt ?? item.imagePrompt } : item);
                return { ...prev, experience: newExp };
            } else if (type === 'project') {
                const newProj = prev.projects.map(item => item.id === id ? { ...item, imageUrl: newImageUrl, imagePrompt: newImagePrompt ?? item.imagePrompt } : item);
                return { ...prev, projects: newProj };
            } else if (type === 'hero') {
                return { ...prev, heroImageUrl: newImageUrl, heroImagePrompt: newImagePrompt ?? prev.heroImagePrompt };
            }
            return prev;
        });
    };

    const handleImageEdit = (item: EditableItem, type: ItemType) => setEditingImage({ item, type });
    const handleCloseModal = () => setEditingImage(null);

    const handleRegenerateImage = async () => {
        if (!editingImage || !editingImage.item.imagePrompt) return;
        setIsReGenerating(true);
        try {
            const newImageUrl = await generateSingleImage(editingImage.item.imagePrompt);
            updateItemImage(editingImage.item.id, editingImage.type, newImageUrl);
        } catch (error) {
            console.error("Image regeneration failed:", error);
            alert("Failed to regenerate image. Please try again.");
        } finally {
            setIsReGenerating(false);
            handleCloseModal();
        }
    };
    
    const handleUploadClick = () => uploadInputRef.current?.click();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && editingImage) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const newImageUrl = event.target?.result as string;
                updateItemImage(editingImage.item.id, editingImage.type, newImageUrl);
                handleCloseModal();
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handlePromptChange = (newPrompt: string) => {
        if (!editingImage) return;
        const newItem = { ...editingImage.item, imagePrompt: newPrompt };
        setEditingImage(prev => prev ? ({ ...prev, item: newItem }) : null);
    };

    const componentProps = { data, setData, isEditing, theme, onImageEdit: handleImageEdit, openInputModal, isAnimated: !isEditing };

    const sectionMap: Record<Section['type'], React.ReactNode> = {
        'about': <AboutSection {...componentProps} />,
        'experience': <ExperienceSection {...componentProps}/>,
        'projects': <ProjectsSection {...componentProps}/>,
        'skills': <SkillsSection {...componentProps} />,
        'education': <EducationSection {...componentProps} />,
        'contact': <ContactSection {...componentProps} />,
    };

  return (
    <div className={`${theme.background} ${theme.textPrimary}`}>
      <HeroSection {...componentProps} />
      <main>
        {data.sections.map((section) => (
             <SectionWrapper key={section.id} title={section.title} isEditing={isEditing} theme={theme}
                onDragStart={(e) => onDragStart(e, section)} onDragOver={onDragOver} onDrop={(e) => onDrop(e, section)}>
                {sectionMap[section.type]}
            </SectionWrapper>
        ))}
      </main>

        <InputModal 
            isOpen={inputModalState.isOpen}
            onClose={closeInputModal}
            onSubmit={inputModalState.onSubmit}
            title={inputModalState.title}
            label={inputModalState.label}
            initialValue={inputModalState.initialValue}
        />

       {editingImage && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={handleCloseModal}>
                <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md text-white relative" onClick={e => e.stopPropagation()}>
                    <button onClick={handleCloseModal} className="absolute top-2 right-2 p-1 text-gray-400 hover:text-white"><XIcon className="w-6 h-6"/></button>
                    <h3 className="text-xl font-bold mb-4">Edit Image</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-semibold text-gray-400">AI Image Prompt</label>
                            <textarea 
                                value={editingImage.item.imagePrompt || ''}
                                onChange={(e) => handlePromptChange(e.target.value)}
                                className="w-full h-24 p-2 mt-1 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button onClick={handleRegenerateImage} disabled={isReGenerating || !editingImage.item.imagePrompt} className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg">
                                {isReGenerating ? (
                                    <>
                                    <div className="w-5 h-5 border-2 border-dashed rounded-full animate-spin border-white"></div>
                                    Generating...
                                    </>
                                ) : (
                                    <>
                                    <ReGenerateIcon className="w-5 h-5"/>
                                    Re-generate with AI
                                    </>
                                )}
                            </button>
                            <button onClick={handleUploadClick} className="flex-1 flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg">
                                <UploadIcon className="w-5 h-5"/>
                                Upload Image
                            </button>
                            <input type="file" ref={uploadInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                        </div>
                    </div>
                </div>
            </div>
        )}

    </div>
  );
};

export default WebsiteDisplay;