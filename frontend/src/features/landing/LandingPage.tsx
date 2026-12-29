import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleDot,
  FileCheck2,
  FolderKanban,
  Lightbulb,
  Layers3,
  ListChecks,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import { Brand } from '@/app/Brand'

import './landing.css'

const stages = [
  { number: '01', label: 'Ideia', icon: Lightbulb },
  { number: '02', label: 'Projeto', icon: FolderKanban },
  { number: '03', label: 'Módulos', icon: Layers3 },
  { number: '04', label: 'Requisitos', icon: ListChecks },
]

const features = [
  {
    number: '01',
    icon: Lightbulb,
    title: 'Dê forma às ideias',
    description:
      'Registre problema, solução e público antes de abrir um projeto. A ideia continua ligada ao que nasceu dela.',
  },
  {
    number: '02',
    icon: FolderKanban,
    title: 'Organize o projeto',
    description:
      'Reúna contexto e decisões em um espaço próprio, com módulos que refletem as partes do produto.',
  },
  {
    number: '03',
    icon: FileCheck2,
    title: 'Especifique o trabalho',
    description:
      'Descreva requisitos funcionais, regras e critérios de aceitação com identificadores consistentes.',
  },
]

export function LandingPage() {
  const reduceMotion = useReducedMotion()
  const enter = reduceMotion ? false : { opacity: 0, y: 18 }

  return (
    <div className='landing-page'>
      <a href='#landing-content' className='landing-skip-link'>
        Pular para o conteúdo
      </a>

      <header className='landing-header'>
        <div className='landing-wrap landing-header-inner'>
          <Link to='/' aria-label='RushSpec, início' className='landing-brand'>
            <Brand compact />
          </Link>
          <nav aria-label='Navegação da página' className='landing-nav'>
            <a href='#fluxo'>Como funciona</a>
            <a href='#recursos'>Recursos</a>
          </nav>
          <div className='landing-header-actions'>
            <Link to='/login' className='landing-login'>
              Entrar
            </Link>
            <Link to='/login' className='landing-button landing-button-primary landing-nav-cta'>
              Acessar workspace <ArrowUpRight aria-hidden='true' size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main id='landing-content'>
        <section className='landing-hero landing-wrap' aria-labelledby='landing-title'>
          <div className='landing-hero-copy'>
            <motion.div
              initial={enter}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
              className='landing-eyebrow'
            >
              <span className='landing-eyebrow-mark' aria-hidden='true' />
              Workspace para produto e engenharia
            </motion.div>
            <motion.h1
              id='landing-title'
              initial={enter}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.2, 0.8, 0.2, 1] }}
            >
              Da ideia à especificação, <span>com contexto.</span>
            </motion.h1>
            <motion.p
              className='landing-hero-description'
              initial={enter}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.17, ease: [0.2, 0.8, 0.2, 1] }}
            >
              Organize ideias, projetos, módulos e requisitos em um só lugar. O RushSpec mantém o
              caminho entre intenção e implementação fácil de consultar.
            </motion.p>
            <motion.div
              className='landing-hero-actions'
              initial={enter}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <Link
                to='/login'
                className='landing-button landing-button-primary landing-button-large'
              >
                Acessar o RushSpec <ArrowUpRight aria-hidden='true' size={18} />
              </Link>
              <a href='#fluxo' className='landing-text-link'>
                Ver o fluxo <ArrowDown aria-hidden='true' size={15} />
              </a>
            </motion.div>
            <motion.div
              className='landing-hero-note'
              initial={enter}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <Check aria-hidden='true' size={15} />
              Ideias primeiro. Especificações conectadas ao projeto.
            </motion.div>
          </div>

          <motion.div
            className='landing-product-frame'
            initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
            aria-label='Prévia da organização de um projeto no RushSpec'
          >
            <div className='landing-product-topbar'>
              <div className='landing-window-controls' aria-hidden='true'>
                <span />
                <span />
                <span />
              </div>
              <span className='landing-product-name'>rushspec / workspace</span>
              <span className='landing-product-status'>
                <i /> Workspace
              </span>
            </div>
            <div className='landing-product-body'>
              <aside className='landing-product-sidebar' aria-label='Seções do workspace'>
                <div className='landing-product-project'>
                  <span className='landing-project-icon'>R</span>
                  <span>
                    <strong>Seu workspace</strong>
                    <small>Especificação</small>
                  </span>
                </div>
                <div className='landing-sidebar-label'>Organização</div>
                <div className='landing-sidebar-item'>
                  <Lightbulb size={15} /> Ideias <b>03</b>
                </div>
                <div className='landing-sidebar-item'>
                  <FolderKanban size={15} /> Projetos
                </div>
                <div className='landing-sidebar-item is-active'>
                  <Layers3 size={15} /> Módulos
                </div>
                <div className='landing-sidebar-item'>
                  <ListChecks size={15} /> Requisitos
                </div>
                <div className='landing-sidebar-rule' />
                <div className='landing-sidebar-foot'>
                  <CircleDot size={14} /> Contexto conectado
                </div>
              </aside>

              <div className='landing-product-main'>
                <div className='landing-product-heading'>
                  <div>
                    <div className='landing-product-breadcrumb'>
                      PROJETO <span>/</span> ESPECIFICAÇÃO
                    </div>
                    <h2>Visão do projeto</h2>
                    <p>Módulos e requisitos organizados por contexto.</p>
                  </div>
                  <span className='landing-product-menu' aria-hidden='true'>
                    •••
                  </span>
                </div>

                <div className='landing-product-summary'>
                  <div className='landing-summary-copy'>
                    <span className='landing-summary-kicker'>ESTRUTURA</span>
                    <strong>Da ideia aos critérios de aceitação</strong>
                    <span>Um percurso que mantém as decisões próximas do trabalho.</span>
                  </div>
                  <div className='landing-summary-nodes' aria-hidden='true'>
                    <motion.span
                      initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.57, duration: 0.3, ease: 'easeOut' }}
                    >
                      <Lightbulb size={15} />
                    </motion.span>
                    <motion.i
                      initial={reduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 0.7, duration: 0.25, ease: 'easeOut' }}
                    />
                    <motion.span
                      initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.79, duration: 0.3, ease: 'easeOut' }}
                    >
                      <Layers3 size={15} />
                    </motion.span>
                    <motion.i
                      initial={reduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 0.92, duration: 0.25, ease: 'easeOut' }}
                    />
                    <motion.span
                      className='is-final'
                      initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.01, duration: 0.3, ease: 'easeOut' }}
                    >
                      <FileCheck2 size={15} />
                    </motion.span>
                  </div>
                </div>

                <div className='landing-module-card'>
                  <div className='landing-module-heading'>
                    <div className='landing-module-symbol'>
                      <Layers3 size={16} />
                    </div>
                    <div>
                      <strong>Módulo de acesso</strong>
                      <span>2 requisitos vinculados</span>
                    </div>
                    <ArrowUpRight aria-hidden='true' size={16} />
                  </div>
                  <div className='landing-requirement-row'>
                    <span className='landing-requirement-id'>RF-001</span>
                    <span className='landing-requirement-title'>Autenticação de usuários</span>
                    <span className='landing-requirement-state'>Definido</span>
                  </div>
                  <div className='landing-acceptance-row'>
                    <Check aria-hidden='true' size={14} /> Critérios de aceitação vinculados
                  </div>
                </div>

                <div className='landing-product-footer'>
                  <span>
                    <span className='landing-footer-dot' /> Contexto preservado
                  </span>
                  <span>Atualizado no projeto</span>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section id='fluxo' className='landing-flow-section'>
          <div className='landing-wrap'>
            <div className='landing-section-heading'>
              <div>
                <span className='landing-section-kicker'>UM FLUXO, DO COMEÇO AO DETALHE</span>
                <h2>O contexto acompanha cada etapa.</h2>
              </div>
              <p>
                Cada parte se conecta à seguinte. A equipe encontra decisões e requisitos sem
                reconstruir o caminho a cada conversa.
              </p>
            </div>

            <div className='landing-flow-track' aria-label='Etapas do fluxo no RushSpec'>
              {stages.map(({ number, label, icon: Icon }, index) => (
                <div className='landing-flow-step' key={number}>
                  <div className='landing-flow-step-top'>
                    <span>{number}</span>
                    {index < stages.length - 1 && <span className='landing-flow-connector' />}
                  </div>
                  <div className='landing-flow-icon'>
                    <Icon aria-hidden='true' size={20} />
                  </div>
                  <h3>{label}</h3>
                  <p>
                    {
                      [
                        'Registre o ponto de partida.',
                        'Reúna o contexto do produto.',
                        'Separe as áreas do sistema.',
                        'Defina comportamento e aceite.',
                      ][index]
                    }
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id='recursos' className='landing-features-section landing-wrap'>
          <div className='landing-section-heading landing-feature-heading'>
            <div>
              <span className='landing-section-kicker'>FEITO PARA SEGUIR O RACIOCÍNIO</span>
              <h2>Da primeira anotação ao trabalho pronto para construir.</h2>
            </div>
            <p>
              Comece pequeno, organize o projeto e detalhe o que precisa ser desenvolvido conforme
              as decisões ficam claras.
            </p>
          </div>
          <div className='landing-feature-grid'>
            {features.map(({ number, icon: Icon, title, description }) => (
              <article className='landing-feature-card' key={number}>
                <div className='landing-feature-card-top'>
                  <span className='landing-feature-icon'>
                    <Icon aria-hidden='true' size={19} />
                  </span>
                  <span>{number}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className='landing-feature-arrow' aria-hidden='true'>
                  <ArrowRight size={16} />
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className='landing-close-section landing-wrap'>
          <div className='landing-close-panel'>
            <div className='landing-close-mark' aria-hidden='true'>
              R
            </div>
            <div>
              <span className='landing-section-kicker'>RUSHSPEC</span>
              <h2>Comece pela ideia. Continue com clareza.</h2>
              <p>Abra seu workspace e mantenha o contexto do produto junto da especificação.</p>
            </div>
            <Link
              to='/login'
              className='landing-button landing-button-primary landing-button-large'
            >
              Entrar no workspace <ArrowUpRight aria-hidden='true' size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className='landing-footer landing-wrap'>
        <Link to='/' aria-label='RushSpec, início'>
          <Brand compact />
        </Link>
        <span>Ideias, projetos e especificações em um só lugar.</span>
        <a href='#landing-content' className='landing-footer-top'>
          Voltar ao topo <ArrowUpRight aria-hidden='true' size={14} />
        </a>
      </footer>
    </div>
  )
}
