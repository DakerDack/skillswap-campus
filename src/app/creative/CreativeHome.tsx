import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ApiResult, Listing } from '../../shared/contracts';
import { useApi } from '../../shared/session';
import { Feedback } from '../../shared/ui/Feedback';
import { FlipSkill } from '../../shared/ui/creative/FlipSkill';
import './CreativeHome.css';

function CampusCollage() {
  return (
    <div className="creative-home-collage" aria-hidden="true">
      <div className="creative-home-orange-paper" />
      <div className="creative-home-paper-scrap" />
      <div className="creative-home-portrait">
        <figure className="creative-home-photo">
          <img
            src="/creative/round-2/campus-student-cutout.png"
            alt=""
            width="1254"
            height="1254"
            fetchPriority="high"
          />
        </figure>
      </div>
      <figure className="creative-home-coding-photo">
        <img src="/creative/round-2/coding-desk.png" alt="" width="1448" height="1086" />
        <figcaption>
          <span>CODE / CREATE</span>
          <span>LEARN BY DOING ↗</span>
        </figcaption>
      </figure>
      <img
        className="creative-home-camera"
        src="/creative/round-2/camera-cutout.png"
        alt=""
        width="1536"
        height="1024"
      />
      <div className="creative-home-photo-label">
        A DIFFERENT
        <br />
        POINT OF VIEW.
      </div>
      <div className="creative-home-hand-note">
        campus skills
        <br />
        <span>passed on.</span>
      </div>
      <span className="creative-home-collage-brand">
        <i />
        <i />
      </span>
    </div>
  );
}

export function CreativeHome() {
  const api = useApi();
  const [result, setResult] = useState<ApiResult<Listing[]>>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setResult(undefined);
    void api.listListings().then((response) => {
      if (current) setResult(response);
    });
    return () => {
      current = false;
    };
  }, [api, attempt]);

  const listings = result?.ok ? result.data : [];

  return (
    <div className="creative-home">
      <section className="creative-home-hero" aria-label="校园技能互助">
        <div className="creative-home-title-block">
          <p className="creative-home-kicker">
            <span />
            CAMPUS SKILLS. SHARED POSSIBILITIES.
          </p>
          <div className="creative-home-title-wrap">
            <h1 className="creative-home-title" aria-label="让校园里的技能，成为彼此的帮助。">
              <span aria-hidden="true">SKILL</span>
              <span aria-hidden="true">SWAP</span>
            </h1>
            <svg
              className="creative-home-title-stroke"
              viewBox="0 0 600 160"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M8 136C148 89 371 17 562 16c44 0-80 77-180 128 93-18 159-33 206-53"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        <CampusCollage />
        <div className="creative-home-copy">
          <div className="creative-home-description">
            <p>
              在校园里，
              <br />
              分享你会的，找到你想学的。
            </p>
            <span>EXCHANGE WHAT YOU KNOW. GROW TOGETHER.</span>
          </div>
          <div className="creative-home-actions">
            <Link className="creative-home-link creative-home-link-primary" to="/explore">
              探索技能<span aria-hidden="true">↗</span>
            </Link>
            <Link className="creative-home-link creative-home-link-secondary" to="/publish">
              发布需求<span aria-hidden="true">＋</span>
            </Link>
          </div>
          <p className="creative-home-footnote">
            不必什么都会。<span>从你擅长的一件事开始。</span>
          </p>
        </div>
      </section>

      <section className="home-market" aria-labelledby="home-market-title">
        <header className="home-market-heading">
          <span className="home-market-edition">
            01 /<br />
            THE CAMPUS
            <br />
            BOARD
          </span>
          <div>
            <p className="home-market-eyebrow">FROM ONE STUDENT TO ANOTHER</p>
            <h2 id="home-market-title">
              有些事，<span>刚好可以一起学。</span>
            </h2>
          </div>
          <Link className="home-market-all" to="/explore">
            发现全部技能<span aria-hidden="true">↗</span>
          </Link>
        </header>
        <div className="home-market-body">
          {!result ? (
            <Feedback kind="loading">正在加载校园技能…</Feedback>
          ) : !result.ok ? (
            <Feedback kind="error" onRetry={() => setAttempt((value) => value + 1)}>
              {result.error.message}
            </Feedback>
          ) : !listings.length ? (
            <Feedback kind="empty">
              这里暂时还没有上架帖子，发布你想分享的技能或需要的帮助吧。
            </Feedback>
          ) : (
            <>
              {listings.slice(0, 2).map((listing, index) => (
                <div className="home-market-card" key={listing.id}>
                  <span className="home-market-caption">
                    {listing.kind === 'offer'
                      ? 'SOMETHING TO SHARE / 我可以教你'
                      : 'SOMETHING TO LEARN / 我想学一点'}
                  </span>
                  <FlipSkill listing={listing} index={index + 1} />
                </div>
              ))}
              <div className="home-market-story">
                <span className="home-market-story-mark" aria-hidden="true">
                  //
                </span>
                <p>
                  会一点，
                  <br />
                  就能帮一点。
                </p>
                <Link to="/publish">
                  这一行，留给你的技能。<span aria-hidden="true">＋</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
