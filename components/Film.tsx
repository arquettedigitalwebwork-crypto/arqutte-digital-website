export default function Film() {
  return (
    <>
      <dialog className="filmbox" data-filmbox aria-label="Arquette Digital film">
        <button type="button" data-close aria-label="Close film">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"></path>
          </svg>
        </button>
        <video data-filmvideo src="/video/film-2.mp4" poster="/video/film-2.webp" controls playsInline preload="none"></video>
      </dialog>
    </>
  );
}
