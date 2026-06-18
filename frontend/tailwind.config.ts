import type { Config } from 'tailwindcss';

const config: Config = {
	darkMode: 'class',
	content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
	theme: {
		extend: {
			colors: {
				directus: {
					purple: '#6644FF',
					'purple-dark': '#5535E8',
					'purple-light': '#E8E0FF',
					dark: '#172940',
				},
			},
		},
	},
	plugins: [],
};

export default config;
