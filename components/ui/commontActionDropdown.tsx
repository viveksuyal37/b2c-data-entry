// import React, {
//   createContext,
//   useContext,
//   useEffect,
//   useRef,
//   useState,
// } from 'react';

// interface DropdownContextType {
//   isOpen: boolean;
//   setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
// }

// const DropdownContext = createContext<DropdownContextType | undefined>(
//   undefined
// );

// const useDropdownContext = (): DropdownContextType => {
//   const context = useContext(DropdownContext);
//   if (!context) {
//     throw new Error('Dropdown components must be used within a Dropdown');
//   }
//   return context;
// };

// interface DropdownProps {
//   isRelative?: boolean;
//   children: React.ReactNode;
// }

// export function Dropdown({ children, isRelative = false }: DropdownProps) {
//   const [isOpen, setIsOpen] = useState(false);

//   const boxRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     function handleClickOutside(event: any) {
//       if (boxRef.current && !boxRef.current.contains(event.target)) {
//         setIsOpen(false);
//       }
//     }

//     document.addEventListener('click', handleClickOutside);
//     return () => {
//       document.removeEventListener('click', handleClickOutside);
//     };
//   }, []);

//   return (
//     <DropdownContext.Provider value={{ isOpen, setIsOpen }}>
//       <div ref={boxRef} className={`${isRelative && isOpen ? 'relative' : ''}`}>
//         {children}
//       </div>
//     </DropdownContext.Provider>
//   );
// }

// interface DropdownTriggerProps {
//   children: React.ReactNode;
//   asChild?: boolean;
// }

// export function DropdownTrigger({
//   children,
//   asChild = false,
// }: DropdownTriggerProps) {
//   const { isOpen, setIsOpen } = useDropdownContext();

//   const handleClick = () => {
//     setIsOpen(!isOpen);
//   };

//   if (asChild) {
//     return React.cloneElement(
//       React.Children.only(children) as React.ReactElement,
//       {
//         onClick: handleClick,
//         'aria-expanded': isOpen,
//         'aria-haspopup': true,
//       }
//     );
//   }

//   return (
//     <button onClick={handleClick} aria-expanded={isOpen} aria-haspopup="true">
//       {children}
//     </button>
//   );
// }

// interface DropdownContentProps {
//   children: React.ReactNode;
//   className?: string;
// }

// export function DropdownContent({
//   children,
//   className = '',
// }: DropdownContentProps) {
//   const { isOpen } = useDropdownContext();

//   if (!isOpen) return null;

//   return (
//     <div
//       className={`select-clip !rtl:right-0 absolute z-10 mt-1 min-w-[10rem] rounded-md bg-popover p-2 ltr:right-11 2xl:ltr:right-14 rtl:left-4 ${className}`}
//     >
//       {children}
//     </div>
//   );
// }

// interface DropdownGroupProps {
//   children: React.ReactNode;
// }

// export function DropdownGroup({ children }: DropdownGroupProps) {
//   return <div className="flex flex-col gap-1 py-1">{children}</div>;
// }

// interface DropdownItemProps {
//   children: React.ReactNode;
//   className?: string;
//   onClick?: () => void;
// }

// export function DropdownItem({
//   children,
//   className = '',
//   onClick,
// }: DropdownItemProps) {
//   const { setIsOpen } = useDropdownContext();

//   const handleClick = () => {
//     if (onClick) onClick();
//     setIsOpen(false);
//   };

//   return (
//     <button
//       className={`flex w-full items-center overflow-y-hidden rounded-sm px-2 py-1.5 text-sm text-white transition-colors hover:bg-primary focus:text-white focus:outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 dark:text-gray48 dark:hover:bg-grayBlue dark:hover:!text-white rtl:flex-row-reverse rtl:justify-between ${className} `}
//       onClick={handleClick}
//     >
//       {children}
//     </button>
//   );
// }
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

interface DropdownContextType {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const DropdownContext = createContext<DropdownContextType | undefined>(
  undefined
);

const useDropdownContext = (): DropdownContextType => {
  const context = useContext(DropdownContext);
  if (!context) {
    throw new Error('Dropdown components must be used within a Dropdown');
  }
  return context;
};

interface DropdownProps {
  children: React.ReactNode;
  isRelative?: boolean;
}

export function Dropdown({ children, isRelative }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  return (
    <DropdownContext.Provider value={{ isOpen, setIsOpen }}>
      <div ref={boxRef} className={`relative inline-block ${isRelative}`}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

interface DropdownTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
}

export function DropdownTrigger({
  children,
  asChild = false,
}: DropdownTriggerProps) {
  const { isOpen, setIsOpen } = useDropdownContext();

  const handleClick = () => {
    setIsOpen(!isOpen);
  };
  if (asChild) {
    const child = React.Children.only(children) as React.ReactElement<
      React.HTMLAttributes<HTMLElement>
    >;

    return React.cloneElement(child, {
      onClick: handleClick,
      'aria-expanded': isOpen,
      'aria-haspopup': true,
    });
  }

  return (
    <button onClick={handleClick} aria-expanded={isOpen} aria-haspopup="true">
      {children}
    </button>
  );
}

interface DropdownContentProps {
  children: React.ReactNode;
  className?: string;
}

export function DropdownContent({
  children,
  className = '',
}: DropdownContentProps) {
  const { isOpen } = useDropdownContext();
  const contentRef = useRef<HTMLDivElement>(null);

  // Helper: Find scrollable parent
  const findScrollParent = (element: HTMLElement): HTMLElement | null => {
    let parent: HTMLElement | null = element.parentElement;
    while (parent) {
      const style = getComputedStyle(parent);
      const overflowY = style.overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll') {
        return parent;
      }
      parent = parent.parentElement;
    }
    return null;
  };

  useEffect(() => {
    if (isOpen && contentRef.current) {
      const scrollParent = findScrollParent(contentRef.current);
      if (scrollParent) {
        contentRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="absolute right-[0px]">
      <div
        ref={contentRef}
        className={`relative right-[0px] top-[-5px] z-10 mt-1 min-w-[10rem] rounded-md bg-popover p-2 shadow-lg ltr:right-0 rtl:left-0 ${className} `}
      >
        {children}
      </div>
    </div>
  );
}
interface DropdownGroupProps {
  children: React.ReactNode;
}

export function DropdownGroup({ children }: DropdownGroupProps) {
  return <div className="flex flex-col gap-1 py-1">{children}</div>;
}

interface DropdownItemProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function DropdownItem({
  children,
  className = '',
  onClick,
}: DropdownItemProps) {
  const { setIsOpen } = useDropdownContext();

  const handleClick = () => {
    if (onClick) onClick();
    setIsOpen(false);
  };

  return (
    <button
      className={`flex w-full items-center rounded-sm px-2 py-1.5 text-sm text-white transition-colors hover:bg-primary focus:text-white focus:outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 dark:text-gray48 dark:hover:bg-grayBlue dark:hover:!text-white rtl:flex-row-reverse rtl:justify-between ${className} `}
      onClick={handleClick}
    >
      {children}
    </button>
  );
}
