import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Listing } from '../../contracts';
import { DEMO_USERS } from '../../mocks/seed';
import './FlipSkill.css';

export function listingArtwork(listing: Listing) {
  const category = listing.category.trim().toLowerCase();
  // 自由分类不猜测；题名须与类别相符才用具象配图，编辑后不沿用旧主题。
  if (
    ['摄影', 'photography'].includes(category) &&
    /摄影|拍摄|相机|构图|镜头|photo/i.test(listing.title)
  )
    return 'photo';
  if (
    ['编程', 'coding', 'programming'].includes(category) &&
    /编程|代码|程序|python|java|typescript|c\+\+|c#|coding/i.test(listing.title)
  )
    return 'code';
  return 'type';
}

/** 翻转的是一条真实帖子；图片仅是编辑配图，不是上传字段。 */
export function FlipSkill({ listing, index = 1 }: { listing: Listing; index?: number }) {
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
        <span>{listing.active ? '已上架' : '已下架'}</span>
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
                <span className="creative-flip-display" aria-hidden="true">
                  {art === 'photo'
                    ? 'A NEW\nFOCUS.'
                    : art === 'code'
                      ? 'HELLO,\nWORLD.'
                      : listing.category}
                </span>
                {art === 'photo' ? (
                  <img
                    className="creative-flip-camera"
                    src="/creative/round-2/camera-cutout.png"
                    alt=""
                    width="1536"
                    height="1024"
                  />
                ) : art === 'code' ? (
                  <img
                    className="creative-flip-code"
                    src="/creative/round-2/coding-desk.png"
                    alt=""
                    width="1448"
                    height="1086"
                  />
                ) : (
                  <span className="creative-flip-generic" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                )}
                {art !== 'type' && (
                  <span className="creative-flip-stamp" aria-hidden="true">
                    CAMPUS
                    <br />
                    SKILL EXCHANGE
                  </span>
                )}
                <span className="creative-flip-front-bottom">
                  {art === 'type' ? listing.category : `编辑配图 / ${listing.category}`}
                  <span className="creative-flip-cue" aria-hidden="true">
                    翻面了解 <span className="creative-flip-cue-icon">↻</span>
                  </span>
                </span>
              </span>
              <span className="creative-flip-back" aria-hidden={!flipped}>
                {faceHeading}
                <span className="creative-flip-back-label">THE OTHER SIDE / 互助说明</span>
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
          <small>点击 / 触屏 / Enter 翻面</small>
        </span>
        <Link className="creative-detail-link" to={`/listings/${listing.id}`}>
          查看详情 <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}
