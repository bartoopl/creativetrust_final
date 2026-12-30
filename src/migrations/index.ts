import * as migration_20261112_085549_initial from './20261112_085549_initial';
import * as migration_20261112_205715_mcp_api_keys from './20261112_205715_mcp_api_keys';
import * as migration_20261114_213000_portfolio_seo_title from './20261114_213000_portfolio_seo_title';
import * as migration_20261209_203332_newsletter_subscribers from './20261209_203332_newsletter_subscribers';
import * as migration_20261209_211557_newsletter_email_status from './20261209_211557_newsletter_email_status';

export const migrations = [
  {
    up: migration_20261112_085549_initial.up,
    down: migration_20261112_085549_initial.down,
    name: '20261112_085549_initial',
  },
  {
    up: migration_20261112_205715_mcp_api_keys.up,
    down: migration_20261112_205715_mcp_api_keys.down,
    name: '20261112_205715_mcp_api_keys',
  },
  {
    up: migration_20261114_213000_portfolio_seo_title.up,
    down: migration_20261114_213000_portfolio_seo_title.down,
    name: '20261114_213000_portfolio_seo_title',
  },
  {
    up: migration_20261209_203332_newsletter_subscribers.up,
    down: migration_20261209_203332_newsletter_subscribers.down,
    name: '20261209_203332_newsletter_subscribers',
  },
  {
    up: migration_20261209_211557_newsletter_email_status.up,
    down: migration_20261209_211557_newsletter_email_status.down,
    name: '20261209_211557_newsletter_email_status'
  },
];
