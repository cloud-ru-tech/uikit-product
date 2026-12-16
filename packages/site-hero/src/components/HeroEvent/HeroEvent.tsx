import cn from 'classnames';
import type { ReactNode } from 'react';

import { UsersSVG } from '@cloud-ru/uikit-product-icons';
import { Layout } from '@cloud-ru/uikit-product-site-layout';
import { extractSupportProps, WithLayoutType, WithSupportProps } from '@cloud-ru/uikit-product-utils';
import { Breadcrumbs, BreadcrumbsProps } from '@snack-uikit/breadcrumbs';
import { PromoTag, PromoTagProps } from '@snack-uikit/promo-tag';

import { HERO_COLORS } from '../../constants';
import { HeroButtonProps, HeroEventButton, Place, PlaceProps } from '../../helperComponents';
import { HeroActionRow } from '../../helperComponents/HeroActionRow/HeroActionRow';
import { HeroColor } from '../../types';
import { AUDIENCE_LABELS, FORMAT_LABELS } from './constants';
import styles from './styles.module.scss';
import { Audience, Format } from './types';
import { getParticipantCountLabel } from './utils';

export type HeroEventProps = WithSupportProps<{
  /** CSS - класснейм */
  className?: string;
  /** Заголовок события */
  title: string;
  /** Начало события события */
  startsAt: string;
  /** Место проведения события */
  place: Omit<PlaceProps, 'title'> & { title?: PlaceProps['title'] };
  /** Ссылка на изображение */
  image: string;
  /** Цвета фона */
  backgroundColor?: HeroColor;
  /** Категория события */
  category?: PromoTagProps;
  /** Формат проведения события */
  format?: Format;
  /** Аудитория, для которой проводится событие */
  audience?: Audience;
  /** Действие страницы в верхней строке Hero */
  pageAction?: ReactNode;
  /** Хлебные крошки для события */
  breadcrumbs: BreadcrumbsProps['items'];
  /** Настройки кнопки */
  button: HeroButtonProps;
  /** Количество регистраций */
  participantCount?: number;
}> &
  WithLayoutType;

export function HeroEvent({
  className,
  title,
  breadcrumbs,
  pageAction,
  backgroundColor = HERO_COLORS.NeutralBackground,
  category,
  format,
  audience,
  startsAt,
  place,
  image,
  button,
  participantCount,
  layoutType,
  ...rest
}: HeroEventProps) {
  const formatTitle = format ? FORMAT_LABELS[format] : undefined;
  const audienceTitle = audience ? AUDIENCE_LABELS[audience] : undefined;
  const showTagRow = Boolean(category || formatTitle || audienceTitle);

  return (
    <Layout.SectionWrapper
      layoutType={layoutType}
      className={cn(className, styles.sectionWrapper)}
      data-section-background={backgroundColor}
    >
      <section className={styles.wrapper} data-layout-type={layoutType} {...extractSupportProps(rest)}>
        <div
          className={styles.heroEvent}
          data-layout-type={layoutType}
          data-with-page-action={Boolean(pageAction) || undefined}
          data-with-image={Boolean(image) || undefined}
        >
          <HeroActionRow action={pageAction}>
            <Breadcrumbs size='xs' items={breadcrumbs} data-test-id='hero-event__breadcrumbs' />
          </HeroActionRow>

          <div className={styles.content} data-layout-type={layoutType}>
            <div className={styles.left} data-layout-type={layoutType}>
              <div className={styles.titleWrapper} data-layout-type={layoutType}>
                {showTagRow && (
                  <div className={styles.tagRow}>
                    {category && <PromoTag {...category} color='decor' size='xs' className={styles.promoTag} />}
                    {formatTitle && (
                      <PromoTag
                        appearance='violet'
                        text={formatTitle}
                        color='decor'
                        size='xs'
                        className={styles.promoTag}
                      />
                    )}
                    {audienceTitle && (
                      <PromoTag
                        appearance='violet'
                        text={audienceTitle}
                        color='decor'
                        size='xs'
                        className={styles.promoTag}
                      />
                    )}
                  </div>
                )}

                <div className={styles.textWrapper} data-layout-type={layoutType}>
                  <h1 className={styles.title} data-layout-type={layoutType}>
                    {title}
                  </h1>

                  <p className={styles.coords} data-color={backgroundColor}>
                    <time className={styles.time}>
                      {startsAt}
                      {place.title && ', '}
                    </time>

                    {place.title && <Place {...place} title={place.title} />}
                  </p>
                </div>
              </div>

              <div className={styles.buttonRow} data-layout-type={layoutType}>
                <HeroEventButton {...button} layoutType={layoutType} className={styles.button} />

                {participantCount ? (
                  <div className={styles.participantCount} data-test-id='hero-event__participant-count'>
                    <UsersSVG size={24} className={styles.participantCountIcon} />

                    <span className={styles.participantCountLabel}>
                      {participantCount} {getParticipantCountLabel(participantCount)}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            <div className={styles.imageWrapper} data-layout-type={layoutType}>
              <img className={styles.image} alt='hero_img' src={image} data-layout-type={layoutType} />
            </div>
          </div>
        </div>
      </section>
    </Layout.SectionWrapper>
  );
}
