import { useId, useState, type ComponentProps } from 'react';
import { Link } from 'react-router-dom';
import { EXAMPLE_OWNER, type Listing } from '../../contracts';
import { DEMO_USERS } from '../../mocks/seed';
import { PosterImage } from './PosterImage';
import { listingArtwork } from './artwork';
export { listingArtwork } from './artwork';
import './FlipSkill.css';

/** 翻转的是一条真实帖子；图片仅是编辑配图，不是上传字段。 */
export function FlipSkill({
  listing,
  index = 1,
  detailLinkProps,
}: {
  listing: Listing;
  index?: number;
  detailLinkProps?: Pick<ComponentProps<typeof Link>, 'id' | 'state' | 'onClick'>;
}) {
  const [flipped, setFlipped] = useState(false);
  const descriptionId = useId();
  const art = listingArtwork(listing);
  const kind = listing.kind === 'offer' ? '提供技能' : '寻求帮助';
  const author =
    DEMO_USERS.find((user) => user.id === listing.ownerId)?.nickname ?? listing.ownerId;
  const faceHeading = (
    <span className="creative-flip-heading">
      <span className="creative-flip-kind" data-kind={listing.kind}>
        {kind}
      </span>
      <span className="creative-flip-title">{listing.title}</span>
    </span>
  );
  return (
    <article
      className="creative-flip"
      aria-label={listing.title}
      data-art={art}
      data-kind={listing.kind}
      data-flipped={flipped}
    >
      <div className="creative-flip-caption">
        <span>
          {String(index).padStart(2, '0')} / {listing.category}
        </span>
        <span>
          {listing.ownerId === EXAMPLE_OWNER ? '示例帖' : listing.active ? '已上架' : '已下架'}
        </span>
      </div>
      <div className="creative-flip-card">
        <h3 className="creative-flip-accessible-title">{listing.title}</h3>
        <button
          type="button"
          className="creative-flip-toggle"
          aria-pressed={flipped}
          aria-label={`${flipped ? '返回正面' : '翻转卡片'}：${listing.title}`}
          aria-describedby={flipped ? descriptionId : undefined}
          onClick={() => setFlipped((value) => !value)}
        >
          <span className="creative-flip-stage">
            <span className="creative-flip-plane">
              <span className="creative-flip-front" aria-hidden={flipped}>
                {faceHeading}
                <span
                  className={`creative-flip-display${!['photo', 'code', 'type'].includes(art) ? ' creative-flip-theme-display' : ''}`}
                  aria-hidden="true"
                >
                  {art === 'photo'
                    ? 'A NEW\nFOCUS.'
                    : art === 'code'
                      ? 'HELLO,\nWORLD.'
                      : listing.category}
                </span>
                {art === 'photo' ? (
                  <PosterImage art="photo" className="creative-flip-camera" />
                ) : art === 'code' ? (
                  <PosterImage art="code" className="creative-flip-code" />
                ) : art !== 'type' ? (
                  <PosterImage art={art} className="creative-flip-theme-image" />
                ) : (
                  <span className="creative-flip-generic" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                )}
                <span className="creative-flip-front-bottom">
                  <span>{art !== 'type' && '编辑配图'}</span>
                  <span className="creative-flip-cue" aria-hidden="true">
                    翻面了解 <span className="creative-flip-cue-icon">↻</span>
                  </span>
                </span>
              </span>
              <span className="creative-flip-back" aria-hidden={!flipped}>
                {faceHeading}
                <span className="creative-flip-description" id={descriptionId}>
                  {listing.description}
                </span>
                <span className="creative-flip-back-facts">
                  <span>分类 / {listing.category}</span>
                  <span>发布者 / {author}</span>
                </span>
                <span className="creative-flip-return creative-flip-cue" aria-hidden="true">
                  返回正面 <span className="creative-flip-cue-icon">↻</span>
                </span>
              </span>
            </span>
          </span>
        </button>
      </div>
      <div className="creative-flip-footer">
        <span>
          <strong>{author}</strong>
        </span>
        <Link {...detailLinkProps} className="creative-detail-link" to={`/listings/${listing.id}`}>
          查看详情 <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}
