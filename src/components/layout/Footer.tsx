export default function Footer() {
  return (
    <footer className="border-t border-neutral-200/70 dark:border-neutral-800/80">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-5">
        <div className="flex justify-center items-center">
          <p className="text-xs text-neutral-400 dark:text-neutral-500 tabular-nums">
            © {new Date().getFullYear()} Jiahao Cao
          </p>
        </div>
      </div>
    </footer>
  );
}
