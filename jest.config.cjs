module.exports = {
    testEnvironment: 'jsdom',
    clearMocks: true,
    testRunner: 'jest-jasmine2',
    setupFilesAfterEnv: ['<rootDir>/assets/js/test-unit/setup.cjs'],
    transform: {
        '^.+\\.js$': ['babel-jest', {
            babelrc: false,
            configFile: false,
            presets: [['@babel/preset-env', { targets: { node: 'current' } }]],
        }],
    },
    testMatch: ['**/assets/js/test-unit/**/*.spec.js'],
    transformIgnorePatterns: ['node_modules[\\\\/](?!@bigcommerce[\\\\/]stencil-utils[\\\\/])'],
    testTimeout: 15000,
};
