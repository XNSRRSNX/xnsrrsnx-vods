import { CHANNEL, GITHUB_URL } from '../config';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const hash = (__GIT_HASH__ as string) || 'unknown';
  return (
    <footer className="flex flex-col justify-center items-center">
      <div className="mt-1">
        <span className="text-gray-500 text-xs">{`${CHANNEL} © ${CURRENT_YEAR}`}</span>
      </div>
      <a
        href="https://github.com/OP-Archives"
        rel="noopener noreferrer"
        target="_blank"
        className="hover:opacity-50 transition-opacity flex items-center justify-center"
      >
        <span className="text-gray-400 text-xs">Template by OP-Archives</span>
      </a>
      <a
        href={`${GITHUB_URL}/commit/${hash}`}
        rel="noopener noreferrer"
        target="_blank"
        className="hover:opacity-50 transition-opacity flex items-center justify-center mb-1"
      >
        <span className="text-gray-400 text-xs">{`Build Version: ${hash}`}</span>
      </a>
    </footer>
  );
}
