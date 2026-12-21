import * as migration_20260807_060807_initial from './20260807_060807_initial';
import * as migration_20260808_222547_add_team_member_founder from './20260808_222547_add_team_member_founder';
import * as migration_20260810_064457_add_services from './20260810_064457_add_services';
import * as migration_20260810_165710_add_testimonials from './20260810_165710_add_testimonials';
import * as migration_20261015_140336_add_project_own_product from './20261015_140336_add_project_own_product';
import * as migration_20261128_173220_payload_3_94_auth from './20261128_173220_payload_3_94_auth';
import * as migration_20261221_125510_service_examples from './20261221_125510_service_examples';

export const migrations = [
  {
    up: migration_20260807_060807_initial.up,
    down: migration_20260807_060807_initial.down,
    name: '20260807_060807_initial',
  },
  {
    up: migration_20260808_222547_add_team_member_founder.up,
    down: migration_20260808_222547_add_team_member_founder.down,
    name: '20260808_222547_add_team_member_founder',
  },
  {
    up: migration_20260810_064457_add_services.up,
    down: migration_20260810_064457_add_services.down,
    name: '20260810_064457_add_services',
  },
  {
    up: migration_20260810_165710_add_testimonials.up,
    down: migration_20260810_165710_add_testimonials.down,
    name: '20260810_165710_add_testimonials',
  },
  {
    up: migration_20261015_140336_add_project_own_product.up,
    down: migration_20261015_140336_add_project_own_product.down,
    name: '20261015_140336_add_project_own_product',
  },
  {
    up: migration_20261128_173220_payload_3_94_auth.up,
    down: migration_20261128_173220_payload_3_94_auth.down,
    name: '20261128_173220_payload_3_94_auth',
  },
  {
    up: migration_20261221_125510_service_examples.up,
    down: migration_20261221_125510_service_examples.down,
    name: '20261221_125510_service_examples'
  },
];
