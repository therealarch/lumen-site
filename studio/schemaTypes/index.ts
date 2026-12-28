import { seo } from './objects/seo';
import { link } from './objects/link';
import { homeBlocks } from './blocks/homeBlocks';
import { video, photoAlbum, blog, category, app } from './documents/content';
import { homePage, siteSettings, aboutPage, servicesPage, contactPage } from './documents/singletons';

export const SINGLETONS = ['homePage', 'siteSettings', 'aboutPage', 'servicesPage', 'contactPage'];
export const schemaTypes = [homePage, video, photoAlbum, blog, category, app, aboutPage, servicesPage, contactPage, siteSettings, seo, link, ...homeBlocks];
