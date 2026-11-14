import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const stage = document.querySelector<HTMLElement>('[data-car-stage]');
const hero = document.querySelector<HTMLElement>('[data-hero]');
const depart = stage?.querySelector<HTMLElement>('[data-car-depart]');
const enter = stage?.querySelector<HTMLElement>('[data-car-enter]');
const drift = stage?.querySelector<HTMLElement>('[data-car-drift]');

if (stage && hero && depart && enter && drift) {
  const smoke = stage.querySelectorAll<SVGElement>('[data-smoke]');
  const exhaust = stage.querySelectorAll<SVGElement>('[data-exhaust]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion) {
    stage.classList.add('is-ready');
  } else {
    const carWidth = depart.offsetWidth;
    const heroWidth = hero.clientWidth;
    const startX = -(heroWidth / 2 + carWidth);
    const exitX = heroWidth / 2 + carWidth;

    gsap.set(enter, { x: startX, y: 8 });
    gsap.set(smoke, { opacity: 0 });
    gsap.set(exhaust, { opacity: 0 });
    stage.classList.add('is-ready');

    const createDeparture = () => {
      const departure = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      departure
        .to(depart, { x: exitX, ease: 'power2.in', duration: 1 }, 0)
        .to(depart, { rotation: -1.2, ease: 'sine.inOut', duration: 0.5 }, 0)
        .to(exhaust, { opacity: 0.5, x: -10, duration: 0.5, stagger: 0.1, ease: 'none' }, 0)
        .to(exhaust, { opacity: 0, duration: 0.5, ease: 'none' }, 0.5);
    };

    gsap
      .timeline({ onComplete: createDeparture })
      .to(enter, { x: -60, y: -6, duration: 1.5, ease: 'power2.in' }, 0)
      .to(drift, { rotation: 7, duration: 0.6, ease: 'sine.out' }, 1.1)
      .to(enter, { x: 0, y: 0, duration: 0.9, ease: 'power3.out' }, 1.5)
      .to(smoke, { opacity: 0.6, x: -12, duration: 0.5, stagger: 0.08, ease: 'power1.out' }, 1.7)
      .to(drift, { rotation: -1.5, duration: 0.35, ease: 'sine.inOut' }, 2.2)
      .to(drift, { rotation: 0, duration: 0.45, ease: 'sine.out' }, 2.55)
      .to(enter, { y: 3, duration: 0.12, ease: 'power1.out', yoyo: true, repeat: 1 }, 2.4)
      .to(smoke, { opacity: 0, x: -30, duration: 0.9, stagger: 0.08, ease: 'power1.in' }, 2.2);
  }
}
