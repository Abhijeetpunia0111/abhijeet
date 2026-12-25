import { useMemo, useState } from 'react';
import GuidelineFanPreloader from './ui/guideline-fan-preloader';
import { introImages, introThemes } from '../data/projectIntro';
import { projects } from '../data/projects';
import type { Project } from '../data/projects';

/** The moment (in the reel's own seconds) where the cards have formed their staircase. */
const STAIRCASE = 2.75;

/** Top of a project page: the opening reel, which plays once and stays on its last frame. */
export default function ProjectHero({ project }: { project: Project }) {
  const theme = introThemes[project.slug];
  const images = useMemo(() => introImages(project), [project]);
  const plate = String(projects.indexOf(project) + 1).padStart(2, '0');
  const year = project.date.split(' ').pop() ?? '';
  const [kind] = project.category.split(' · ');

  // state, not a ref, so the labels object stays stable between renders
  const [labels] = useState(() => ({
    top: [`Vol. ${year}`, 'Case study', `Plate ${plate}`],
    bottom: ['Opening reel', 'Seven plates'],
  }));

  return (
    <div className="case__hero">
      <GuidelineFanPreloader
        text={project.title}
        images={images}
        labels={labels}
        counterLabel=""
        place={year}
        region={kind}
        paper={theme?.paper}
        ink={theme?.ink}
        accent={theme?.accent}
        scenes={1}
        loop={false}
        stopAt={STAIRCASE}
        alt={project.banner.alt}
        height="100%"
      />
    </div>
  );
}
