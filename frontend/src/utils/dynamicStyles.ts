interface SectionStyle {
  background?: string;
  gradientStart?: string;
  gradientEnd?: string;
  textColor?: string;
  titleColor?: string;
  accentColor?: string;
}

export interface DesignSystem {
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    textLight: string;
    benefitsGradientStart: string;
    benefitsGradientEnd: string;
    featuresGradientStart: string;
    featuresGradientEnd: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    headingFontUrl?: string;
    bodyFontUrl?: string;
  };
  style: 'modern' | 'classic' | 'minimalist' | 'bold' | 'elegant' | 'playful';
  industry: string;
}

export interface ProjectWithStyles {
  hero?: { style?: SectionStyle };
  benefits?: { style?: SectionStyle };
  features?: { style?: SectionStyle };
  designSystem?: DesignSystem;
}

export class DynamicStyleManager {
  private static injectedStyleId = 'dynamic-landing-styles';
  private static injectedFontsId = 'dynamic-google-fonts';

  static injectProjectStyles(project: ProjectWithStyles): void {
    if (project.designSystem) {
      this.injectGoogleFonts(project.designSystem.typography);
    }
    this.injectSectionStyles(project);
  }

  static injectDesignSystem(designSystem: DesignSystem): void {
    this.injectGoogleFonts(designSystem.typography);
    this.injectCustomCSS(designSystem);
  }

  private static injectGoogleFonts(typography: DesignSystem['typography']): void {
    // Remove existing font link
    const existingFontLink = document.getElementById(this.injectedFontsId);
    if (existingFontLink) {
      existingFontLink.remove();
    }

    // Create combined font URL
    const fonts = [];
    if (typography.headingFontUrl) {
      fonts.push(typography.headingFontUrl);
    }
    if (typography.bodyFontUrl && typography.bodyFontUrl !== typography.headingFontUrl) {
      fonts.push(typography.bodyFontUrl);
    }

    if (fonts.length > 0) {
      const link = document.createElement('link');
      link.id = this.injectedFontsId;
      link.rel = 'stylesheet';
      link.href = fonts[0]; // Use the first font URL, modify if needed for multiple
      document.head.appendChild(link);
    }
  }

  private static injectSectionStyles(project: ProjectWithStyles): void {
    // Remove existing styles
    const existingStyle = document.getElementById(this.injectedStyleId);
    if (existingStyle) {
      existingStyle.remove();
    }

    const css = this.generateSectionCSS(project);

    // Create and inject style element
    const styleElement = document.createElement('style');
    styleElement.id = this.injectedStyleId;
    styleElement.textContent = css;
    document.head.appendChild(styleElement);
  }

  private static generateSectionCSS(project: ProjectWithStyles): string {
    let css = '';

    // Base typography from design system
    if (project.designSystem?.typography) {
      const { typography } = project.designSystem;
      css += `
        :root {
          --font-heading: '${typography.headingFont}', sans-serif;
          --font-body: '${typography.bodyFont}', sans-serif;
        }
      `;
    }

    // Get fallback colors from design system for backward compatibility
    const fallbackColors = this.getFallbackColors(project);

    // Hero section styles - use section styles if available, otherwise fall back to design system
    const heroStyle = {
      gradientStart: project.hero?.style?.gradientStart || fallbackColors.primary,
      gradientEnd: project.hero?.style?.gradientEnd || fallbackColors.secondary,
      titleColor: project.hero?.style?.titleColor || '#ffffff',
      textColor: project.hero?.style?.textColor || 'rgba(255, 255, 255, 0.9)',
      accentColor: project.hero?.style?.accentColor || fallbackColors.accent
    };

    css += `
      .hero-content {
        background: linear-gradient(135deg, ${heroStyle.gradientStart}, ${heroStyle.gradientEnd}) !important;
      }
      .hero-title {
        font-family: var(--font-heading) !important;
        color: ${heroStyle.titleColor} !important;
      }
      .hero-description {
        font-family: var(--font-body) !important;
        color: ${heroStyle.textColor} !important;
      }
      .hero-cta {
        background: ${heroStyle.accentColor} !important;
        font-family: var(--font-body) !important;
        border: none !important;
        font-weight: 600 !important;
      }
      .hero-cta:hover {
        background: ${this.darkenColor(heroStyle.accentColor, 10)} !important;
      }
    `;

    // Benefits section styles
    const benefitsStyle = {
      gradientStart: project.benefits?.style?.gradientStart || fallbackColors.benefitsGradientStart || fallbackColors.primary,
      gradientEnd: project.benefits?.style?.gradientEnd || fallbackColors.benefitsGradientEnd || fallbackColors.accent,
      titleColor: project.benefits?.style?.titleColor || '#ffffff',
      textColor: project.benefits?.style?.textColor || 'rgba(255, 255, 255, 0.9)',
      accentColor: project.benefits?.style?.accentColor || fallbackColors.accent
    };

    css += `
      .benefits-section {
        background: linear-gradient(135deg, ${benefitsStyle.gradientStart}, ${benefitsStyle.gradientEnd}) !important;
      }
      .benefits-title {
        font-family: var(--font-heading) !important;
        color: ${benefitsStyle.titleColor} !important;
      }
      .benefits-description {
        font-family: var(--font-body) !important;
        color: ${benefitsStyle.textColor} !important;
      }
    `;

    // Features section styles
    const featuresStyle = {
      gradientStart: project.features?.style?.gradientStart || fallbackColors.featuresGradientStart || fallbackColors.secondary,
      gradientEnd: project.features?.style?.gradientEnd || fallbackColors.featuresGradientEnd || fallbackColors.primary,
      titleColor: project.features?.style?.titleColor || '#ffffff',
      textColor: project.features?.style?.textColor || 'rgba(255, 255, 255, 0.9)',
      accentColor: project.features?.style?.accentColor || fallbackColors.accent
    };

    css += `
      .features-section {
        background: linear-gradient(135deg, ${featuresStyle.gradientStart}, ${featuresStyle.gradientEnd}) !important;
      }
      .features-title {
        font-family: var(--font-heading) !important;
        color: ${featuresStyle.titleColor} !important;
      }
      .features-description {
        font-family: var(--font-body) !important;
        color: ${featuresStyle.textColor} !important;
      }
      .feature-item:before {
        color: ${featuresStyle.accentColor} !important;
      }
    `;

    return css;
  }

  private static getFallbackColors(project: ProjectWithStyles) {
    return {
      primary: project.designSystem?.colorScheme?.primary || '#667eea',
      secondary: project.designSystem?.colorScheme?.secondary || '#764ba2',
      accent: project.designSystem?.colorScheme?.accent || '#007bff',
      benefitsGradientStart: project.designSystem?.colorScheme?.benefitsGradientStart,
      benefitsGradientEnd: project.designSystem?.colorScheme?.benefitsGradientEnd,
      featuresGradientStart: project.designSystem?.colorScheme?.featuresGradientStart,
      featuresGradientEnd: project.designSystem?.colorScheme?.featuresGradientEnd
    };
  }

  private static injectCustomCSS(designSystem: DesignSystem): void {
    // Remove existing styles
    const existingStyle = document.getElementById(this.injectedStyleId);
    if (existingStyle) {
      existingStyle.remove();
    }

    const { colorScheme, typography, style } = designSystem;

    // Generate CSS based on design system
    const css = `
      /* Dynamic Design System Styles */
      :root {
        --color-primary: ${colorScheme.primary};
        --color-secondary: ${colorScheme.secondary};
        --color-accent: ${colorScheme.accent};
        --color-background: ${colorScheme.background};
        --color-text: ${colorScheme.text};
        --color-text-light: ${colorScheme.textLight};
        --font-heading: '${typography.headingFont}', sans-serif;
        --font-body: '${typography.bodyFont}', sans-serif;
      }

      /* Apply dynamic colors to components */
      .dynamic-hero-content {
        background: linear-gradient(135deg, ${colorScheme.primary}, ${colorScheme.secondary}) !important;
        color: white !important;
      }

      .benefits-section.dynamic-benefits-section {
        background: linear-gradient(135deg, ${colorScheme.benefitsGradientStart}, ${colorScheme.benefitsGradientEnd}) !important;
        color: white !important;
      }

      .features-section.dynamic-features-section {
        background: linear-gradient(135deg, ${colorScheme.featuresGradientStart}, ${colorScheme.featuresGradientEnd}) !important;
        color: white !important;
      }

      .dynamic-hero-title {
        font-family: var(--font-heading) !important;
        color: white !important;
      }

      .dynamic-hero-description {
        font-family: var(--font-body) !important;
        color: rgba(255, 255, 255, 0.9) !important;
      }

      .dynamic-hero-cta {
        background: ${colorScheme.accent} !important;
        font-family: var(--font-body) !important;
        border: none !important;
        font-weight: 600 !important;
      }

      .dynamic-hero-cta:hover {
        background: ${this.darkenColor(colorScheme.accent, 10)} !important;
      }

      .dynamic-benefits-title, .dynamic-features-title {
        font-family: var(--font-heading) !important;
        color: white !important;
      }

      .dynamic-benefit-title {
        font-family: var(--font-heading) !important;
        color: #2c3e50 !important;
      }

      .dynamic-benefit-description {
        font-family: var(--font-body) !important;
        color: #5a6c7d !important;
      }

      .dynamic-benefits-description, .dynamic-features-description {
        font-family: var(--font-body) !important;
        color: rgba(255, 255, 255, 0.9) !important;
      }

      .dynamic-benefit-card {
        background: ${colorScheme.background} !important;
        border: 1px solid ${this.lightenColor(colorScheme.primary, 80)} !important;
        ${this.getStyleSpecificCSS(style)}
      }

      .dynamic-feature-item {
        font-family: var(--font-body) !important;
        color: white !important;
        background: rgba(255, 255, 255, 0.15) !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
        backdrop-filter: blur(10px) !important;
      }

      .dynamic-feature-item:before {
        color: ${colorScheme.accent} !important;
        background: rgba(255, 255, 255, 0.2) !important;
      }

      .dynamic-section-header {
        background: ${this.lightenColor(colorScheme.primary, 95)} !important;
        border-bottom-color: ${this.lightenColor(colorScheme.primary, 80)} !important;
      }

      .dynamic-edit-section-btn {
        background: ${colorScheme.primary} !important;
        font-family: var(--font-body) !important;
      }

      .dynamic-edit-section-btn:hover:not(:disabled) {
        background: ${this.darkenColor(colorScheme.primary, 10)} !important;
      }


      /* Style-specific adjustments */
      ${this.getGlobalStyleCSS(style, colorScheme)}
    `;

    // Create and inject style element
    const styleElement = document.createElement('style');
    styleElement.id = this.injectedStyleId;
    styleElement.textContent = css;
    document.head.appendChild(styleElement);
  }

  private static getStyleSpecificCSS(style: DesignSystem['style']): string {
    switch (style) {
      case 'modern':
        return 'border-radius: 12px !important; box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;';
      case 'classic':
        return 'border-radius: 4px !important; box-shadow: 0 2px 8px rgba(0,0,0,0.15) !important;';
      case 'minimalist':
        return 'border-radius: 2px !important; box-shadow: none !important; border-width: 1px !important;';
      case 'bold':
        return 'border-radius: 8px !important; box-shadow: 0 6px 16px rgba(0,0,0,0.2) !important; border-width: 2px !important;';
      case 'elegant':
        return 'border-radius: 16px !important; box-shadow: 0 8px 24px rgba(0,0,0,0.1) !important;';
      case 'playful':
        return 'border-radius: 20px !important; box-shadow: 0 4px 16px rgba(0,0,0,0.15) !important;';
      default:
        return '';
    }
  }

  private static getGlobalStyleCSS(style: DesignSystem['style'], colorScheme: DesignSystem['colorScheme']): string {
    switch (style) {
      case 'bold':
        return `
          .dynamic-hero-title { font-weight: 800 !important; letter-spacing: -0.02em !important; }
          .dynamic-benefit-title { font-weight: 700 !important; }
        `;
      case 'elegant':
        return `
          .dynamic-hero-title { font-weight: 300 !important; letter-spacing: 0.02em !important; }
          .dynamic-benefit-title { font-weight: 400 !important; }
        `;
      case 'minimalist':
        return `
          .dynamic-hero-title { font-weight: 400 !important; }
          .dynamic-benefit-title { font-weight: 500 !important; }
        `;
      default:
        return '';
    }
  }

  private static lightenColor(color: string, percent: number): string {
    // Simple color lightening function
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = ((num >> 16) + amt);
    const G = (((num >> 8) & 0x00FF) + amt);
    const B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
  }

  private static darkenColor(color: string, percent: number): string {
    // Simple color darkening function
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = ((num >> 16) - amt);
    const G = (((num >> 8) & 0x00FF) - amt);
    const B = (num & 0x0000FF) - amt;
    return "#" + (0x1000000 + (R > 255 ? 255 : R < 0 ? 0 : R) * 0x10000 +
      (G > 255 ? 255 : G < 0 ? 0 : G) * 0x100 +
      (B > 255 ? 255 : B < 0 ? 0 : B)).toString(16).slice(1);
  }

  static removeInjectedStyles(): void {
    const styleElement = document.getElementById(this.injectedStyleId);
    const fontElement = document.getElementById(this.injectedFontsId);

    if (styleElement) {
      styleElement.remove();
    }
    if (fontElement) {
      fontElement.remove();
    }
  }
}