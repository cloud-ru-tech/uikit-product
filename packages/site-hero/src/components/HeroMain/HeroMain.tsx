import cn from 'classnames';
import { Fragment, type ReactNode } from 'react';

import { ButtonPromoOutline, ButtonPromoOutlineProps } from '@cloud-ru/uikit-product-button-predefined';
import { useLocale } from '@cloud-ru/uikit-product-locale';
import { Layout } from '@cloud-ru/uikit-product-site-layout';
import { SiteVideo, SiteVideoProps } from '@cloud-ru/uikit-product-site-media';
import { SiteNavbar, SiteNavbarProps } from '@cloud-ru/uikit-product-site-navbar';
import { RichText } from '@cloud-ru/uikit-product-site-rich-text';
import { TagSpecial, TagSpecialProps } from '@cloud-ru/uikit-product-site-tag';
import { extractSupportProps, WithLayoutType, WithSupportProps } from '@cloud-ru/uikit-product-utils';
import { Breadcrumbs, BreadcrumbsProps } from '@snack-uikit/breadcrumbs';
import { ButtonFilled, ButtonFilledProps, ButtonOutline, ButtonOutlineProps } from '@snack-uikit/button';
import { Typography } from '@snack-uikit/typography';

import { HERO_COLORS } from '../../constants';
import { HeroActionRow } from '../../helperComponents/HeroActionRow/HeroActionRow';
import { HeroColor } from '../../types';
import { PlatformLink, PlatformLinkProps } from './components';
import styles from './styles.module.scss';
import { getAppearanceByBackground, getNavbarAppearanceByBackground, getTitleTypographyProps } from './utils';

export type HeroMainProps = WithSupportProps<
  WithLayoutType<{
    /** Заголовок продукта */
    title: string;
    /** Описание продукта */
    description: string;
    /** Ссылка на изображение */
    image?: string;
    /** Видео */
    video?: SiteVideoProps['video'];
    /** Действие страницы в верхней строке Hero */
    pageAction?: ReactNode;
    /** Хлебные крошки для продукта */
    breadcrumbs: BreadcrumbsProps['items'];
    /** Тэги */
    tags?: Pick<TagSpecialProps, 'text' | 'appearance' | 'tip'>[];
    /** Платформы */
    platforms?: Array<PlatformLinkProps['platform']>;
    /** Обработка клика по платформе */
    handlePlatformClick?: PlatformLinkProps['handlePlatformClick'];
    /** Цвета фона */
    backgroundColor?: HeroColor;
    /** Массив с настройками кнопок ButtonFilled */
    buttons?: [
      Omit<ButtonFilledProps, 'size' | 'appearance'>,
      Omit<ButtonPromoOutlineProps, 'size' | 'appearance'>?,
      Omit<ButtonOutlineProps, 'size'>?,
    ];
    /** CSS - класснейм */
    className?: string;
    /** Navbar */
    navbar?: Pick<SiteNavbarProps, 'items' | 'active' | 'onItemClick' | 'topPosition'>;
  }>
>;

export function HeroMain({
  title,
  description,
  image,
  video,
  breadcrumbs,
  pageAction,
  tags = [],
  platforms = [],
  handlePlatformClick,
  backgroundColor = 'neutral-background1-level',
  buttons,
  navbar,
  layoutType,
  className,
  ...rest
}: HeroMainProps) {
  const { t } = useLocale('SiteHero');

  const isAdaptive = ['mobile', 'tablet'].includes(layoutType);

  return (
    <>
      <Layout.SectionWrapper
        layoutType={layoutType}
        className={cn(className, styles.sectionWrapper, {
          [styles.withNavbarBorderRadius]: navbar && navbar.items.length > 0,
        })}
        data-section-background={backgroundColor}
      >
        <div className={styles.contentWrapper} {...extractSupportProps(rest)} data-layout-type={layoutType}>
          <div
            className={styles.content}
            data-layout-type={layoutType}
            data-with-page-action={Boolean(pageAction) || undefined}
            data-with-image={Boolean(image) || undefined}
          >
            <div className={styles.left} data-layout-type={layoutType}>
              <div className={styles.leftContent} data-layout-type={layoutType}>
                <HeroActionRow action={layoutType === 'mobile' ? undefined : pageAction}>
                  <Breadcrumbs size='xs' items={breadcrumbs} data-test-id='hero-main__breadcrumbs' />
                </HeroActionRow>

                {(tags.length > 0 || (layoutType === 'mobile' && pageAction)) && (
                  <HeroActionRow action={layoutType === 'mobile' ? pageAction : undefined}>
                    <div className={styles.tagRow} data-layout-type={layoutType}>
                      {tags.map(({ text, tip, appearance }) => (
                        <TagSpecial
                          key={text}
                          text={text}
                          tip={tip}
                          appearance={appearance}
                          className={styles.promoTag}
                        />
                      ))}
                    </div>
                  </HeroActionRow>
                )}

                <div className={styles.textWrapper}>
                  <Typography tag='h1' family='sans' {...getTitleTypographyProps(layoutType)} className={styles.title}>
                    <RichText richText={title} />
                  </Typography>

                  <Typography.SansBodyL tag='div' className={styles.description}>
                    <RichText richText={description} />
                  </Typography.SansBodyL>

                  {platforms && platforms.length > 0 && handlePlatformClick && (
                    <Typography.SansBodyL tag='p' className={styles.platforms}>
                      {t('Main.platforms')}:{' '}
                      {platforms.map((platform, index) => (
                        <Fragment key={platform.id || platform.title}>
                          <PlatformLink
                            platform={platform}
                            appearance={getAppearanceByBackground(backgroundColor)}
                            handlePlatformClick={handlePlatformClick}
                          />
                          {platforms.length - 1 !== index && ', '}
                        </Fragment>
                      ))}
                    </Typography.SansBodyL>
                  )}
                </div>
              </div>

              {buttons && buttons.length > 0 && (
                <div className={styles.buttons} data-layout-type={layoutType}>
                  <ButtonFilled
                    {...buttons[0]}
                    data-layout-type={layoutType}
                    size='l'
                    appearance='primary'
                    fullWidth={isAdaptive}
                    className={styles.button}
                  />
                  {buttons.length > 1 &&
                    (backgroundColor !== HERO_COLORS.GraphiteAccentDefault ? (
                      <ButtonPromoOutline
                        {...buttons[1]}
                        data-layout-type={layoutType}
                        size='l'
                        appearance='secondary'
                        fullWidth={isAdaptive}
                        className={styles.button}
                      />
                    ) : (
                      <ButtonOutline
                        {...buttons[1]}
                        data-layout-type={layoutType}
                        size='l'
                        fullWidth={isAdaptive}
                        className={styles.button}
                      />
                    ))}
                </div>
              )}
            </div>

            <div className={styles.imageWrapper} data-layout-type={layoutType}>
              <div className={styles.media} data-layout-type={layoutType}>
                {image && <img alt='hero_img' src={image} />}

                {!image && video && <SiteVideo className={styles.video} video={video} layoutType={layoutType} />}
              </div>
            </div>
          </div>
        </div>
      </Layout.SectionWrapper>

      {navbar && navbar.items.length > 0 && (
        <Layout.SectionWrapper
          layoutType={layoutType}
          className={cn(styles.sectionWrapper, styles.navbarWrapper)}
          data-sticky={true}
          data-section-background={backgroundColor}
        >
          <SiteNavbar
            {...navbar}
            appereance={getNavbarAppearanceByBackground(backgroundColor)}
            data-test-id='hero-main__navbar'
          />
        </Layout.SectionWrapper>
      )}
    </>
  );
}
