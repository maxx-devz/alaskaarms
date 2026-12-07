import updateTextWithLiveData from './updateTextWithLiveData';
import tooltipSetup from './tooltipSetup';

export default ($prevArrow, $nextArrow, activeSlideIdx, slidesQuantity, isInfinite, ariaLabel) => {
    if (slidesQuantity < 2 || !$prevArrow || !$nextArrow) return;

    const activeSlideNumber = activeSlideIdx + 1;

    const prevSlideNumber = activeSlideIdx === 0 ? slidesQuantity : activeSlideNumber - 1;
    const arrowLeftText = updateTextWithLiveData(ariaLabel, prevSlideNumber, slidesQuantity);

    // WCAG 2.5.3: the visible text (slick's "Previous"/"Next") must be part
    // of the accessible name, so it is prefixed to the "Go to slide…" label.
    const prevText = $prevArrow.text().trim();
    const nextText = $nextArrow.text().trim();

    $prevArrow.attr({
        'aria-label': prevText ? `${prevText}: ${arrowLeftText}` : arrowLeftText,
        tabindex: !isInfinite && activeSlideIdx === 0 ? -1 : 0,
    });
    tooltipSetup($prevArrow);

    const nextSlideNumber = activeSlideIdx === slidesQuantity - 1 ? 1 : activeSlideNumber + 1;
    const arrowRightText = updateTextWithLiveData(ariaLabel, nextSlideNumber, slidesQuantity);

    $nextArrow.attr({
        'aria-label': nextText ? `${nextText}: ${arrowRightText}` : arrowRightText,
        tabindex: !isInfinite && activeSlideIdx === slidesQuantity - 1 ? -1 : 0,
    });
    tooltipSetup($nextArrow);
};
