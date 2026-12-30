import React, {useRef, useState} from "react";
import {Link} from 'react-router-dom';

const NavbarItem = ({label, to, id, items, onClick}) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);

  const hasChildren = items && items.length > 0;

  if (hasChildren) {
    return (
      <React.Fragment key={id}>
        {isOpen && (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-40"
            onPointerDown={() => {
              setIsOpen(false);
              triggerRef.current?.blur();
            }}
          />
        )}
      <li className={`relative list-none ${isOpen ? "z-[60]" : ""}`}>
        <button
          ref={triggerRef}
          type="button"
          className="nav-link flex w-full items-center justify-between gap-2 border-0 bg-transparent text-left"
          id={id}
          aria-haspopup="true"
          aria-expanded={isOpen}
          aria-controls={`${id}-submenu`}
          onClick={() => setIsOpen((open) => !open)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setIsOpen(false);
          }}
        >
          <span>{label}</span>
          <span aria-hidden="true" className="text-xs">{isOpen ? "▲" : "▼"}</span>
        </button>
        <ul
          id={`${id}-submenu`}
          className={`dropdown-menu bg-primary border-primary-subtle ${isOpen ? "show" : ""}`}
          aria-labelledby={id}
          hidden={!isOpen}
        >

          {items.map((item, i) => (
            <li key={i}>
              <Link
                className="text-white link-success bg-opacity-50 dropdown-item"
                to={item.to}
                onClick={() => {
                  setIsOpen(false);
                  onClick?.();
                }}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </li>
      </React.Fragment>
    );
  }
  return (
    <li className="navbar-item list-none ">
      <Link
        className="nav-link aria-current text-decoration-none"
        to={to}
        onClick={onClick}
      >
        {label}
      </Link>
    </li>
  );
}
export default NavbarItem;

























/**
 * key={item.id}>
 * Porque o risco de "chaves trocadas" só aparece quando:
 *
 * você insere no meio da lista,
 *
 * ou reordena os itens.
 *
 * // Se eu adiciono "X" no começo, o index muda:
 * setItems(["X", "A", "B", "C"]);
 *
 * usando dessa forma evita bug em listas
 * **/
// <ul className="dropdown-filter" aria-labelledby={id}>
//     {/**cada item é um objeto do array, index é a posição dele*/}
//     {items.map((item) => (
//         <li key={item.id}> ou item.href
//             <Link to={item.href}>
//                 {item.label}
//             </Link>
//         </li>
//
//     ))}
// </ul>
