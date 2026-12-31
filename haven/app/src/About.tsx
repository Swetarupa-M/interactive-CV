import { go, Page } from "./parts";

export function About() {
  return (
    <Page title="Why Haven exists">
      <p className="lead">Haven was made by Swetarupa Mishra, who struggles with procrastination too.</p>
      <figure className="quote">
        <blockquote>I created this because procrastination is something I struggle with, and no app out there meets my needs the way I want it to. So I made one. I have believed in customised approaches all my life, so this is one.</blockquote>
        <figcaption>Swetarupa Mishra, founder of Haven</figcaption>
      </figure>
      <section>
        <h2>How Haven began</h2>
        <p>It began with a few pictures of black cats and one idea: an app that takes very little effort, is comforting to look at, and can be changed to suit each person.</p>
        <p>The next idea was kindness. When a deadline slips, Haven doesn't tell you off. It works out what got in the way with you, and shares words from writers, filmmakers and cricketers.</p>
        <p>Then people tried it, and some couldn't tell what it was for. So the words were made clearer.</p>
      </section>
      <section>
        <h2>About Swetarupa</h2>
        <p>Swetarupa studied psychology, English and political science at the University of Delhi, then gender studies at SOAS University of London.</p>
        <p>As a learning support assistant at a London college, Swetarupa wrote a separate support plan for each student, because everyone learns in their own way. Haven works the same way: you can change it until it suits you.</p>
      </section>
      <button className="primary" onClick={() => go("yours")}>Make Haven suit you</button>
    </Page>
  );
}
