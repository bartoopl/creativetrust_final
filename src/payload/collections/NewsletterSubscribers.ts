import type { CollectionConfig } from 'payload';
import { editorsOnly } from '../access';

/**
 * Newsletter signups from the homepage section. Each one asked for a free mini-audit
 * (3 visible problems) of `shopUrl`; `auditStatus` tracks it. Public writes go through
 * POST /api/newsletter with `overrideAccess`, so the collection itself stays editors-only.
 */
export const NewsletterSubscribers: CollectionConfig = {
    slug: 'newsletter-subscribers',
    labels: { singular: 'Subskrybent', plural: 'Subskrybenci' },
    admin: {
        group: 'Newsletter',
        useAsTitle: 'email',
        defaultColumns: ['email', 'shopUrl', 'auditStatus', 'teamEmailSentAt', 'createdAt'],
        description: 'Zapisy z sekcji newslettera na stronie głównej. Każdy zapis to prośba o darmowy mini-audyt sklepu (3 widoczne problemy).',
    },
    access: { read: editorsOnly, create: editorsOnly, update: editorsOnly, delete: editorsOnly },
    fields: [
        { name: 'email', label: 'E-mail', type: 'email', required: true, unique: true, index: true },
        { name: 'shopUrl', label: 'Sklep do mini-audytu', type: 'text', required: true },
        {
            name: 'auditStatus',
            label: 'Mini-audyt',
            type: 'select',
            required: true,
            defaultValue: 'new',
            options: [
                { label: 'Nowy — do zrobienia', value: 'new' },
                { label: 'W trakcie', value: 'in-progress' },
                { label: 'Wysłany', value: 'sent' },
            ],
        },
        {
            name: 'locale',
            label: 'Język',
            type: 'select',
            required: true,
            defaultValue: 'pl',
            options: [
                { label: 'Polski', value: 'pl' },
                { label: 'English', value: 'en' },
            ],
        },
        { name: 'consentAt', label: 'Zgoda na newsletter', type: 'date', required: true, admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'sourcePage', label: 'Strona zapisu', type: 'text', admin: { readOnly: true } },
        { name: 'notes', label: 'Notatki z audytu', type: 'textarea' },
        {
            type: 'collapsible',
            label: 'Wysyłka maili',
            admin: { initCollapsed: false, description: 'Wynik ostatniego zapisu. Puste daty i treść błędu = mail nie wyszedł; sprawdź zmienne EMAIL_* na serwerze.' },
            fields: [
                { name: 'teamEmailSentAt', label: 'Powiadomienie do zespołu wysłane', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
                { name: 'confirmationSentAt', label: 'Potwierdzenie do subskrybenta wysłane', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
                { name: 'emailError', label: 'Błąd wysyłki', type: 'textarea', admin: { readOnly: true } },
            ],
        },
    ],
};
