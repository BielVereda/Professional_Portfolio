import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import githubIcon from '../assets/images/icons/github.png';

// Mantém projetos em destaque visíveis se a API pública do GitHub falhar ou atingir o limite.
const fallbackRepositories = [
    {
        id: 'fallback-alura-racing',
        name: 'Alura_jogo_corrida',
        description: 'Jogo de corrida criado com JavaScript.',
        html_url: 'https://github.com/BielVereda/Alura_jogo_corrida',
        language: 'JavaScript',
        stargazers_count: 5,
        forks_count: 0,
        fork: false
    },
    {
        id: 'fallback-pokemon-battle',
        name: 'Pokemon-Battle',
        description: 'Projeto de batalha Pokémon desenvolvido em TypeScript.',
        html_url: 'https://github.com/BielVereda/Pokemon-Battle',
        language: 'TypeScript',
        stargazers_count: 5,
        forks_count: 0,
        fork: false
    },
    {
        id: 'fallback-java-project',
        name: 'Aulas_LOPAL_Fiamma',
        description: 'Exercícios e projetos de lógica de programação em Java, desenvolvidos no SENAI.',
        html_url: 'https://github.com/BielVereda/Aulas_LOPAL_Fiamma',
        language: 'Java',
        stargazers_count: 5,
        forks_count: 0,
        fork: false
    }
];

const deployedProjects = [
    {
        id: 'ibpv',
        name: 'Igreja Batista Pedra Viva',
        category: 'Site institucional',
        description: 'Site institucional da Igreja Batista Pedra Viva, com informações e conteúdos da comunidade.',
        url: 'https://ibpedraviva.vercel.app/',
        repositoryUrl: 'https://github.com/BielVereda/IBPV_Website_For_Christ'
    },
    {
        id: 'up-up-down',
        name: 'Up, Up & Down!',
        category: 'Acervo de jogos',
        description: 'Acervo comunitário dedicado à preservação dos videogames clássicos.',
        url: 'https://up-up-down.vercel.app/',
        repositoryUrl: 'https://github.com/BielVereda/UpUpDown'
    },
    {
        id: 'resident-evil',
        name: 'Resident Evil Wiki',
        category: 'Wiki',
        description: 'Wiki com conteúdos e referências do universo Resident Evil.',
        url: 'https://residentevil-webverse.vercel.app/',
        repositoryUrl: 'https://github.com/BielVereda/ResidentEvil_WebVerse'
    },
    {
        id: 'github-api',
        name: 'GitHub API',
        category: 'Aplicativo',
        description: 'Aplicativo para consultar e apresentar dados da API do GitHub.',
        url: 'https://git-hub-api-vereda.vercel.app/',
        repositoryUrl: 'https://github.com/BielVereda/GitHub_API'
    },
    {
        id: 'rick-and-morty',
        name: 'Rick and Morty API',
        category: 'Aplicativo',
        description: 'Explore personagens e informações do universo Rick and Morty.',
        url: 'https://rick-and-morty-api-vereda.vercel.app/',
        repositoryUrl: 'https://github.com/BielVereda/Rick_and_Morty_API'
    },
    {
        id: 'observa-sampa',
        name: 'Observa Sampa',
        category: 'Portal de indicadores',
        description: 'Protótipo de portal com indicadores, notícias e parcerias da cidade de São Paulo.',
        url: 'https://site-prefeitura.vercel.app/',
        repositoryUrl: 'https://github.com/BielVereda/Site_Prefeitura'
    }
];

const DESKTOP_PREVIEW_WIDTH = 1280;
const DESKTOP_PREVIEW_HEIGHT = 800;

function ProjectPreview({ project }) {
    const previewRef = useRef(null);
    const [scale, setScale] = useState(0.28);

    useEffect(() => {
        const preview = previewRef.current;
        if (!preview) return undefined;

        const updateScale = () => {
            const width = preview.getBoundingClientRect().width;
            if (width > 0) setScale(width / DESKTOP_PREVIEW_WIDTH);
        };

        updateScale();
        const observer = new ResizeObserver(updateScale);
        observer.observe(preview);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={previewRef}
            className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950"
            style={{ height: DESKTOP_PREVIEW_HEIGHT * scale }}
        >
            <iframe
                src={project.url}
                title={`Prévia desktop de ${project.name}`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                width={DESKTOP_PREVIEW_WIDTH}
                height={DESKTOP_PREVIEW_HEIGHT}
                className="absolute left-0 top-0 max-w-none bg-white"
                style={{
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left'
                }}
            />
        </div>
    );
}

export default function Projects() {
    const [repositories, setRepositories] = useState([]);
    const [loadState, setLoadState] = useState('loading');
    const [activeIndex, setActiveIndex] = useState(0);
    const [isAtEnd, setIsAtEnd] = useState(false);
    const carouselRef = useRef(null);
    const [deployedActiveIndex, setDeployedActiveIndex] = useState(0);
    const [deployedIsAtEnd, setDeployedIsAtEnd] = useState(false);
    const deployedCarouselRef = useRef(null);

    useEffect(() => {
        let isActive = true;

        fetch('https://api.github.com/users/BielVereda/repos?per_page=100&sort=updated')
            .then((response) => {
                if (!response.ok) throw new Error('Falha ao carregar os repositórios');
                return response.json();
            })
            .then((repos) => {
                if (!isActive) return;
                if (!Array.isArray(repos)) throw new Error('Resposta inválida da API do GitHub');
                setRepositories(repos);
                setLoadState('ready');
            })
            .catch(() => {
                if (!isActive) return;
                setRepositories(fallbackRepositories);
                setLoadState('fallback');
            });

        return () => {
            isActive = false;
        };
    }, []);

    const updateCarouselPosition = useCallback(() => {
        const carousel = carouselRef.current;
        const firstCard = carousel?.firstElementChild;
        if (!carousel || !firstCard) return;

        const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
        const cardStep = firstCard.getBoundingClientRect().width + gap;
        const lastCardIndex = carousel.children.length - 1;
        setActiveIndex(Math.min(lastCardIndex, Math.round(carousel.scrollLeft / cardStep)));
        setIsAtEnd(carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 2);
    }, []);

    useEffect(() => {
        updateCarouselPosition();
        window.addEventListener('resize', updateCarouselPosition);
        return () => window.removeEventListener('resize', updateCarouselPosition);
    }, [repositories, updateCarouselPosition]);

    const moveCarousel = (direction) => {
        const carousel = carouselRef.current;
        const firstCard = carousel?.firstElementChild;
        if (!carousel || !firstCard) return;

        const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
        carousel.scrollBy({
            left: (firstCard.getBoundingClientRect().width + gap) * direction,
            behavior: 'smooth'
        });
    };

    const updateDeployedCarouselPosition = useCallback(() => {
        const carousel = deployedCarouselRef.current;
        const firstCard = carousel?.firstElementChild;
        if (!carousel || !firstCard) return;

        const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
        const cardStep = firstCard.getBoundingClientRect().width + gap;
        const lastCardIndex = carousel.children.length - 1;
        setDeployedActiveIndex(Math.min(lastCardIndex, Math.round(carousel.scrollLeft / cardStep)));
        setDeployedIsAtEnd(carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 2);
    }, []);

    useEffect(() => {
        updateDeployedCarouselPosition();
        window.addEventListener('resize', updateDeployedCarouselPosition);
        return () => window.removeEventListener('resize', updateDeployedCarouselPosition);
    }, [updateDeployedCarouselPosition]);

    const moveDeployedCarousel = (direction) => {
        const carousel = deployedCarouselRef.current;
        const firstCard = carousel?.firstElementChild;
        if (!carousel || !firstCard) return;

        const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
        carousel.scrollBy({
            left: (firstCard.getBoundingClientRect().width + gap) * direction,
            behavior: 'smooth'
        });
    };

    return (
        <section id="projects" className="space-y-8 scroll-mt-28 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center md:items-end md:justify-between gap-4">
                <div className="space-y-2">
                <div className="flex items-center justify-center md:justify-start gap-2 text-cyan-400 text-sm font-bold tracking-widest uppercase">
                    Portfólio Prático
                </div>
                    <h2 className="text-4xl font-bold text-white">Repositórios GitHub</h2>
                </div>
                {(loadState === 'ready' || loadState === 'fallback') && (
                    <div className="flex items-center gap-3 text-sm text-slate-400">
                        <span aria-live="polite">{Math.min(activeIndex + 1, repositories.length)} / {repositories.length}</span>
                        <button
                            type="button"
                            onClick={() => moveCarousel(-1)}
                            disabled={activeIndex === 0}
                            aria-label="Repositório anterior"
                            className="p-2 rounded-lg border border-slate-700 text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={() => moveCarousel(1)}
                            disabled={isAtEnd}
                            aria-label="Próximo repositório"
                            className="p-2 rounded-lg border border-slate-700 text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ChevronRight size={18} aria-hidden="true" />
                        </button>
                    </div>
                )}
            </div>

            {loadState === 'loading' && (
                <p className="text-sm text-slate-400" role="status">Carregando repositórios...</p>
            )}

            {loadState === 'fallback' && (
                <p className="text-sm text-slate-400" role="status">
                    Não foi possível atualizar os repositórios agora. Estes são alguns projetos em destaque.
                </p>
            )}

            {(loadState === 'ready' || loadState === 'fallback') && (
                <div
                    ref={carouselRef}
                    onScroll={updateCarouselPosition}
                    className="projects-carousel-scrollbar grid grid-flow-col auto-cols-[100%] sm:auto-cols-[calc((100%_-_1.5rem)/2)] lg:auto-cols-[calc((100%_-_3rem)/3)] gap-6 overflow-x-auto overscroll-x-contain snap-x snap-mandatory scroll-smooth touch-pan-x pb-3"
                    aria-label="Todos os repositórios públicos do GitHub"
                >
                {repositories.map((repo) => (
                    <div 
                        key={repo.id}
                        className="group snap-start bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-6 rounded-2xl flex flex-col justify-between hover:border-cyan-500/40 hover:shadow-xl hover:shadow-cyan-500/10 transition-all duration-300"
                    >
                        <div>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                                <span>{repo.fork ? 'Fork' : 'Repositório'}</span>
                                {repo.language && <span className="text-slate-500">{repo.language}</span>}
                            </div>
                            <h3 className="text-lg font-bold text-white mt-2 break-words group-hover:text-cyan-400 transition-colors duration-300">{repo.name}</h3>
                            <p className="text-slate-400 text-sm mt-3 leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                                {repo.description || 'Sem descrição cadastrada no GitHub.'}
                            </p>
                            <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-4">
                                <span className="bg-slate-800/80 border border-slate-700 text-slate-300 text-[10px] font-medium px-2.5 py-1 rounded-full">
                                    {repo.stargazers_count} {repo.stargazers_count === 1 ? 'estrela' : 'estrelas'}
                                </span>
                                <span className="bg-slate-800/80 border border-slate-700 text-slate-300 text-[10px] font-medium px-2.5 py-1 rounded-full">
                                    {repo.forks_count} {repo.forks_count === 1 ? 'fork' : 'forks'}
                                </span>
                            </div>
                        </div>

                        <div className="flex justify-center md:justify-start gap-4 mt-6 pt-4 border-t border-slate-800/80 text-xs font-semibold">
                            <a
                                href={repo.html_url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors duration-300"
                            >
                                <img src={githubIcon} alt="" aria-hidden="true" className="w-4 h-4 brightness-0 invert" /> Abrir repositório
                            </a>
                        </div>
                    </div>
                ))}
                </div>
            )}

            <div className="space-y-5 pt-4">
                <div className="flex flex-col md:flex-row items-center md:items-end md:justify-between gap-4">
                    <div className="space-y-2">
                        <div className="flex items-center justify-center md:justify-start gap-2 text-cyan-400 text-sm font-bold tracking-widest uppercase">
                            Projetos publicados
                        </div>
                        <h2 className="text-3xl font-bold text-white">Projetos na Vercel</h2>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-400">
                        <span aria-live="polite">
                            {Math.min(deployedActiveIndex + 1, deployedProjects.length)} / {deployedProjects.length}
                        </span>
                        <button
                            type="button"
                            onClick={() => moveDeployedCarousel(-1)}
                            disabled={deployedActiveIndex === 0}
                            aria-label="Projeto publicado anterior"
                            className="p-2 rounded-lg border border-slate-700 text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={() => moveDeployedCarousel(1)}
                            disabled={deployedIsAtEnd}
                            aria-label="Próximo projeto publicado"
                            className="p-2 rounded-lg border border-slate-700 text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ChevronRight size={18} aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <div
                    ref={deployedCarouselRef}
                    onScroll={updateDeployedCarouselPosition}
                    className="projects-carousel-scrollbar grid grid-flow-col auto-cols-[100%] sm:auto-cols-[calc((100%_-_1.5rem)/2)] lg:auto-cols-[calc((100%_-_3rem)/3)] gap-6 overflow-x-auto overscroll-x-contain snap-x snap-mandatory scroll-smooth touch-pan-x pb-3"
                    aria-label="Projetos publicados na Vercel"
                >
                    {deployedProjects.map((project) => (
                        <article
                            key={project.id}
                            className="group snap-start min-w-0 bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-4 sm:p-5 rounded-2xl flex flex-col hover:border-cyan-500/40 hover:shadow-xl hover:shadow-cyan-500/10 transition-all duration-300"
                        >
                            <ProjectPreview project={project} />
                            <div className="flex flex-1 flex-col items-center md:items-start pt-4">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                                    {project.category}
                                </span>
                                <h3 className="text-lg font-bold text-white mt-2 group-hover:text-cyan-400 transition-colors duration-300">
                                    {project.name}
                                </h3>
                                <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                                    {project.description}
                                </p>
                                <div className="mt-5 pt-4 border-t border-slate-800/80 w-full flex flex-wrap items-center justify-center md:justify-start gap-2">
                                    <a
                                        href={project.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`Acessar ${project.name} em nova aba`}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-cyan-500/50 hover:text-cyan-400 transition-colors duration-300"
                                    >
                                        Acessar site
                                        <ExternalLink size={14} aria-hidden="true" />
                                    </a>
                                    <a
                                        href={project.repositoryUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`Acessar repositório de ${project.name} no GitHub`}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-cyan-500/50 hover:text-cyan-400 transition-colors duration-300"
                                    >
                                        Repositório
                                        <img src={githubIcon} alt="" aria-hidden="true" className="h-4 w-4 brightness-0 invert" />
                                    </a>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}