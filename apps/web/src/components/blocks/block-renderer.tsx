import type { Block, BlockType, Tone } from '@asunt/contracts';
import type { ComponentType } from 'react';
import { blockId } from './block-id';
import { AuthoritiesBlock, CardsBlock, ChannelsBlock, CtaBlock, DocumentsBlock, FaqBlock, GalleryBlock, NoticeBlock, PendingBlock, PlacesBlock, PlansBlock, RichTextBlock, StepsBlock, NewsListBlock } from './content-blocks';
import { ChecklistBlock } from './checklist-block';
import { ContactFormBlock } from './contact-form-block';
import { CoverageBlock, JourneyBlock, TimelineBlock, TubesBlock } from './scene-blocks';

export interface BlockProps<T extends BlockType> {
  block: Block<T>;
  tone: Tone;
}

/** Registro de bloques: sumar uno nuevo es agregarlo acá y en @asunt/contracts. */
const REGISTRY: { [T in BlockType]: ComponentType<BlockProps<T>> } = {
  richText: RichTextBlock, notice: NoticeBlock, steps: StepsBlock, checklist: ChecklistBlock, cards: CardsBlock, faq: FaqBlock,
  coverage: CoverageBlock, timeline: TimelineBlock, tubes: TubesBlock, journey: JourneyBlock, cta: CtaBlock, channels: ChannelsBlock,
  places: PlacesBlock, documents: DocumentsBlock, plans: PlansBlock, authorities: AuthoritiesBlock, newsList: NewsListBlock,
  contactForm: ContactFormBlock, gallery: GalleryBlock, pending: PendingBlock,
};

export function BlockRenderer({ blocks, tone }: { blocks: Block[]; tone: Tone }) {
  return (
    <div className="blocks space-y-[clamp(2.5rem,5vw,4rem)]">
      {blocks.map((block, i) => {
        const Component = REGISTRY[block.type] as ComponentType<{ block: Block; tone: Tone }>;
        return <section key={i} className="empty:hidden" id={'title' in block && block.title ? blockId(block.title, i) : undefined}><Component block={block} tone={tone} /></section>;
      })}
    </div>
  );
}
