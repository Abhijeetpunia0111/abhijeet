import { TiltedGridHero } from '@/components/ui/tilted-grid-hero';
import { projects } from '../data/projects';
import './WorkBand.css';

const BANNERS = projects.map((project) => project.banner);

export default function WorkBand() {
  return (
    <section className="work-band" aria-label="Project previews" data-nav-theme="light">
      <TiltedGridHero images={BANNERS} aspectRatio={1.45} tileHeight={42} axis={50} speed={5} className="work-band__stage" />
    </section>
  );
}
