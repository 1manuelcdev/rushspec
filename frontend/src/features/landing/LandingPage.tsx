import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileCheck2,
  FolderKanban,
  Layers3,
  Lightbulb,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import { Brand } from '@/app/Brand'

import './landing.css'

const stages = [
  { number: '01', label: 'Ideia', detail: 'Registre o que precisa mudar.', icon: Lightbulb },
  {
    number: '02',
    label: 'Projeto',
    detail: 'Mantenha as decisões no contexto.',
    icon: FolderKanban,
  },
  { number: '03', label: 'Módulos', detail: 'Organize as partes do produto.', icon: Layers3 },
  { number: '04', label: 'Requisitos', detail: 'Defina comportamento e aceite.', icon: FileCheck2 },
]

export function LandingPage() {
  const reduceMotion = useReducedMotion()
  const initial = reduceMotion ? false : { opacity: 0, y: 16 }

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
          </nav>
          <Link to='/login' className='landing-login'>
            Entrar <ArrowUpRight aria-hidden='true' size={15} />
          </Link>
        </div>
      </header>

      <main id='landing-content'>
        <section className='landing-hero landing-wrap' aria-labelledby='landing-title'>
          <div className='landing-hero-copy'>
            <motion.p
              className='landing-eyebrow'
              initial={initial}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            >
              Workspace para produto e engenharia
            </motion.p>
            <motion.h1
              id='landing-title'
              initial={initial}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06, ease: [0.2, 0.8, 0.2, 1] }}
            >
              Da ideia à especificação de software.
            </motion.h1>
            <motion.p
              className='landing-hero-description'
              initial={initial}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
            >
              Organize ideias, projetos, módulos e requisitos no mesmo contexto, do primeiro
              registro à implementação.
            </motion.p>
            <motion.div
              className='landing-hero-actions'
              initial={initial}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.21, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <Link to='/login' className='landing-button landing-button-primary'>
                Acessar workspace <ArrowUpRight aria-hidden='true' size={17} />
              </Link>
              <a href='#fluxo' className='landing-text-link'>
                Ver como funciona <ArrowRight aria-hidden='true' size={15} />
              </a>
            </motion.div>
          </div>

          <motion.div
            className='landing-product-preview'
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
            aria-label='Prévia de um requisito no RushSpec'
          >
            <div className='preview-heading'>
              <span>Projeto</span>
              <h2>Especificação</h2>
            </div>
            <div className='preview-module'>
              <div className='preview-module-heading'>
                <Layers3 aria-hidden='true' size={16} />
                <span>Módulo de acesso</span>
              </div>
              <div className='preview-requirement'>
                <span className='preview-requirement-id'>RF-001</span>
                <div>
                  <strong>Autenticação de usuários</strong>
                  <span>Critérios de aceitação vinculados</span>
                </div>
                <Check aria-hidden='true' size={16} />
              </div>
            </div>
            <div className='preview-path' aria-hidden='true'>
              {stages.map(({ label }, index) => (
                <span className={index === stages.length - 1 ? 'is-current' : ''} key={label}>
                  {label}
                </span>
              ))}
            </div>
          </motion.div>
        </section>

        <section id='fluxo' className='landing-flow-section'>
          <div className='landing-wrap'>
            <div className='landing-section-heading'>
              <div>
                <span className='landing-section-kicker'>Como funciona</span>
                <h2>O contexto segue com o produto.</h2>
              </div>
              <p>
                Registre uma ideia. Estruture o projeto. Descreva o que deve ser construído e como
                validar cada requisito.
              </p>
            </div>

            <div className='landing-flow-list'>
              {stages.map(({ number, label, detail, icon: Icon }) => (
                <article className='landing-flow-step' key={number}>
                  <span className='landing-flow-number'>{number}</span>
                  <Icon className='landing-flow-icon' aria-hidden='true' size={19} />
                  <div>
                    <h3>{label}</h3>
                    <p>{detail}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className='landing-flow-action'>
              <p>Ideias, projetos e especificações no mesmo workspace.</p>
              <Link to='/login' className='landing-button landing-button-primary'>
                Entrar no RushSpec <ArrowUpRight aria-hidden='true' size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className='landing-footer landing-wrap'>
        <Link to='/' aria-label='RushSpec, início'>
          <Brand compact />
        </Link>
        <span>Ideias, projetos e especificações.</span>
      </footer>
    </div>
  )
}
