import { assets } from "./assets";

export default function DemoSignOn({ enter }: { enter: () => void }) {
  return (
    <main className="demo-sign-on">
      <div className="demo-collage" aria-hidden="true" />
      <section className="demo-panel" aria-labelledby="welcome">
        <div className="demo-content">
          <div
            className="demo-logo"
            style={{ maskImage: `url(${assets.logo})` }}
            role="img"
            aria-label="Decathlon"
          />
          <h1 id="welcome">Hello teammate!</h1>
          <dl>
            <dt>Username</dt>
            <dd>DEMO01</dd>
            <dt>Password</dt>
            <dd>
              <span aria-hidden="true">••••••••••••••</span>
              <span className="sr-only">Demo password</span>
            </dd>
          </dl>
          <button className="demo-enter" onClick={enter}>
            Sign On
          </button>
          <div className="demo-footer">
            <p>
              Change my password <span aria-hidden="true">|</span> Forgotten password ?
            </p>
            <p className="demo-language">language</p>
          </div>
        </div>
      </section>
    </main>
  );
}
