const CHANGELOG_URL = 'https://github.com/codePascal/twilight-imperium-4-companion/blob/main/CHANGELOG.md';

/** Version line, so you can tell which build an installed copy of the app is running. */
export function Footer() {
  return (
    <footer class="footer">
      TI4 Companion{' '}
      <a href={CHANGELOG_URL} target="_blank" rel="noopener noreferrer" title="What's new">
        v{__APP_VERSION__}
      </a>{' '}
      · {__BUILD_COMMIT__}
    </footer>
  );
}
