import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";

import {
  ChevronDown,
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";

import ServiceImage from "@/components/shared/ServiceImage";
import { contactAssets } from "@/data/iconAssets";

import logo from "../../assets/logo-aiautomationhub.webp";
import { groups } from "./navigation";
import "./navigation.css";

interface NavigationIconProps {
  icon: LucideIcon;
  image?: string;
}

function NavigationIcon({ icon: Icon, image }: NavigationIconProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);

  if (!image || failedImage === image) {
    return <Icon size={21} aria-hidden="true" />;
  }

  return (
    <img
      src={image}
      alt=""
      width={21}
      height={21}
      decoding="async"
      draggable={false}
      className="hub-item-image"
      onError={() => {
        setFailedImage(image);
        console.warn("Navigation image unavailable:", image);
      }}
    />
  );
}

export default function Navbar() {
  const [path] = useLocation();
  const [open, setOpen] = useState(-1),
    [mobile, setMobile] = useState(false);
  const head = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(-1);
    setMobile(false);
  }
  useEffect(() => {
    function outside(e: Event) {
      if (!head.current?.contains(e.target as Node)) close();
    }
    const media = matchMedia("(max-width: 1210px)");
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    media.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      media.removeEventListener("change", close);
    };
  }, []);
  useEffect(() => {
    close();
    function jump() {
      const id = window.location.hash.slice(1);
      if (
        [
          "selected-work",
          "future-vision",
          "contact",
          "technology",
          "about",
          "solutions",
          "process",
        ].includes(id)
      ) {
        requestAnimationFrame(() =>
          document.getElementById(id)?.scrollIntoView({ block: "start" }),
        );
      }
    }
    jump();
    window.addEventListener("hashchange", jump);
    return () => window.removeEventListener("hashchange", jump);
  }, [path]);
  return (
    <header
      ref={head}
      className="hub-nav"
      onClick={(e) => {
        if ((e.target as Element).closest("a")) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (open >= 0) {
            document.getElementById("hub-trigger-" + open)?.focus();
            setOpen(-1);
          } else if (mobile) {
            toggle.current?.focus();
            close();
          }
        }
      }}
    >
      <div className="hub-strip">
        <div>
          <a href="tel:+919262838454">
            <ServiceImage
              src={contactAssets.phone}
              size={15}
              className="hub-contact-phone"
              loading="eager"
            />
            +91 9262838454
          </a>
          <a href="mailto:helloaiautomationhub@gmail.com">
            <ServiceImage
              src={contactAssets.email}
              size={16}
              className="hub-contact-email"
              loading="eager"
            />
            helloaiautomationhub@gmail.com
          </a>
          <a href="/work">Our work</a>
          <a href="/start-project">
            Get a quote <ArrowUpRight />
          </a>
        </div>
      </div>

      <div className="hub-bar">
        <a className="hub-brand" href="/" aria-label="AI Automation Hub home">
          <img src={logo} alt="" />
          <span>
            AI Automation <strong>Hub</strong>
          </span>
        </a>
        <button
          ref={toggle}
          className="hub-toggle"
          aria-label={mobile ? "Close menu" : "Open menu"}
          aria-controls="hub-links"
          aria-expanded={mobile}
          onClick={() => {
            setOpen(-1);
            setMobile(!mobile);
          }}
        >
          {mobile ? <X /> : <Menu />}
        </button>
        <nav
          aria-label="Main navigation"
          id="hub-links"
          className={mobile ? "hub-show" : ""}
        >
          <a href="/" aria-current={path === "/" ? "page" : undefined}>
            Home
          </a>
          {groups.map(({ title, intro, items, action }, i) => (
            <div
              key={title}
              onBlur={(e) => {
                if (mobile) return;
                if (
                  e.relatedTarget &&
                  !e.currentTarget.contains(e.relatedTarget as Node) &&
                  open === i
                )
                  setOpen(-1);
              }}
            >
              <button
                id={"hub-trigger-" + i}
                aria-expanded={open === i}
                aria-controls={"hub-menu-" + i}
                onClick={(e) => {
                  const next = open === i ? -1 : i;
                  setOpen(next);
                  if (mobile && next >= 0) {
                    const el = e.currentTarget;
                    requestAnimationFrame(() =>
                      el.scrollIntoView({ block: "start" }),
                    );
                  }
                }}
              >
                {title}
                <ChevronDown size={13} />
              </button>
              <div
                hidden={open !== i}
                className="hub-panel"
                id={"hub-menu-" + i}
                aria-labelledby={"hub-trigger-" + i}
                role="region"
              >
                <div className="hub-intro">
                  <span>AI AUTOMATION HUB</span>
                  <h2>{title}</h2>
                  <p>{intro}</p>
                  {action && (
                    <a href={action[1]}>
                      {action[0]} <ArrowRight size={16} />
                    </a>
                  )}
                </div>
                <div className="hub-items">
                  {items.map(([Icon, label, desc, url, image]) => {
                    const content = (
                      <>
                        <NavigationIcon icon={Icon} image={image} />
                        <span>
                          <b>{label}</b>
                          <small>{desc}</small>
                        </span>
                      </>
                    );
                    return url ? (
                      <a key={label} href={url}>
                        {content}
                        <ArrowUpRight size={15} />
                      </a>
                    ) : (
                      <div key={label}>{content}</div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
          <a href="/#contact">Contact</a>
          <div className="hub-mobile">
            <a href="/start-project" className="hub-cta">
              Request a free consultation <ArrowUpRight size={16} />
            </a>
            <a href="tel:+919262838454">+91 9262838454</a>
            <a href="mailto:helloaiautomationhub@gmail.com">
              helloaiautomationhub@gmail.com
            </a>
          </div>
        </nav>
        <a className="hub-cta" href="/start-project">
          Request a free consultation <ArrowUpRight size={16} />
        </a>
      </div>
    </header>
  );
}
