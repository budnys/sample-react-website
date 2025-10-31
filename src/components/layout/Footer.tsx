const Footer = () => {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 py-6 md:py-0">
      <div className="container mx-auto px-4 flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
        <p className="text-center text-sm leading-loose text-gray-600 dark:text-gray-400 md:text-left">
          © {new Date().getFullYear()} Our Family Adventures. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
