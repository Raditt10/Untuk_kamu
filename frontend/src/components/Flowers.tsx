import type { AnimationEvent, ComponentProps, CSSProperties } from 'react';
import iris from '../assets/flowers/iris.webp';
import lily from '../assets/flowers/lily.webp';
import bud from '../assets/flowers/bud.webp';
import blush from '../assets/flowers/blush.webp';
import gold from '../assets/flowers/gold.webp';
import blushBlur from '../assets/flowers/blush-blur.webp';
import goldBlur from '../assets/flowers/gold-blur.webp';
import './Flowers.css';

// Letak pangkal tangkai di tiap gambar: titik tumpu ayunan
const PIVOT = new Map([[iris, 43], [lily, 31], [bud, 54], [blush, 58], [gold, 70], [blushBlur, 57], [goldBlur, 66]]);

const Flower = ({ src, className = '', style }: { src: string; className?: string; style?: CSSProperties }) => (
  <img
    src={src}
    alt=""
    draggable={false}
    className={`flower ${className}`}
    style={{ '--pivot': `${PIVOT.get(src)}%`, ...style } as CSSProperties}
    // Baru tumbuh setelah gambarnya siap, supaya tidak muncul mendadak di koneksi lambat
    onLoad={e => e.currentTarget.classList.add('grown')}
  />
);

// Kanan selesai tumbuh atau berayun -> giliran kiri, lalu kembali ke kanan, dan seterusnya
const passWind = (e: AnimationEvent<HTMLDivElement>) => {
  const { classList } = e.target as HTMLElement;
  if (classList.contains('near-right')) e.currentTarget.dataset.wind = 'left';
  else if (e.animationName === 'flowerBreeze') e.currentTarget.dataset.wind = 'right';
};

// Bunga besar di kiri dan kanan layar. Yang buram ada di belakang, memberi kesan jauh
export const Garden = () => (
  <div className="garden" aria-hidden="true" onAnimationEnd={passWind}>
    <Flower src={goldBlur} className="far-left" />
    <Flower src={blushBlur} className="far-right" />
    <Flower src={iris} className="near-left" />
    <Flower src={lily} className="near-right" />
  </div>
);

// [gambar, letak % dan tinggi % terhadap kotaknya, kemiringan], urut dari belakang ke depan
type Stem = [string, number, number, number];

const BOUQUET: Stem[] = [
  [bud, 50, 226, 20],
  [blush, 50, 238, 9],
  [gold, 50, 228, -13],
  [bud, 50, 178, -46],
  [lily, 50, 184, 30],
  [iris, 50, 180, -32],
  [iris, 50, 180, -2],
];

const MEADOW: Stem[] = [
  [goldBlur, 1, 118, -9],
  [blushBlur, 99, 118, 9],
  [lily, 21, 76, 3],
  [lily, 78, 76, -3],
  [blush, 14, 104, -5],
  [gold, 91, 104, 5],
];

const Stems = ({ stems, ...props }: ComponentProps<'div'> & { stems: Stem[] }) => (
  <div aria-hidden="true" {...props}>
    {stems.map(([src, left, height, lean], i) => (
      <Flower
        key={i}
        src={src}
        style={{
          '--left': `${left}%`,
          '--height': `${height}%`,
          '--lean': `${lean}deg`,
          '--delay': `${0.5 + i * 0.09}s`,
        } as CSSProperties}
      />
    ))}
  </div>
);

// Buket kecil yang mengintip dari balik amplop
export const Bouquet = (props: ComponentProps<'div'>) => <Stems className="bouquet" stems={BOUQUET} {...props} />;

// Taman di penutup landing page, tumbuh dari balik awan footer
export const Meadow = () => <Stems className="meadow enter" stems={MEADOW} />;
