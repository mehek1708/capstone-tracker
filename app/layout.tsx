import './globals.css';
import './theme.css';
import './refinement.css';
import './interaction.css';
import './auth.css';
import './glass-garden.css';
import './garden-enhancements.css';
import './final-refinements.css';
import './reminders.css';
import './holidays.css';
import './visual-polish.css';
import Script from 'next/script';
import {themeBootstrap} from '../src/theme';
export const metadata = {title:'Capstone · Every hour brings you closer',description:'Northwest University School of Education field experience tracker'};
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en" suppressHydrationWarning><body><Script id="capstone-theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{__html:themeBootstrap}}/>{children}</body></html>}
