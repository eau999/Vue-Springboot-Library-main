// 跨域配置
module.exports = {
    devServer: {
        port: 9876,
        proxy: {
            '/api': {
                target: 'http://localhost:9090',
                changeOrigin: true,
                pathRewrite: {
                    '^/api': ''
                }
            }
        }
    },
    // 添加以下配置解决编译问题
    transpileDependencies: ['vue-router'],
    configureWebpack: {
        module: {
            rules: [
                {
                    test: /\.mjs$/,
                    include: /node_modules/,
                    type: 'javascript/auto'
                }
            ]
        }
    },
    chainWebpack: config => {
        config.module
            .rule('js')
            .include
            .add(/vue-router/)
            .end()
            .use('babel-loader')
            .loader('babel-loader')
            .tap(options => {
                return {
                    ...options,
                    plugins: [
                        '@babel/plugin-proposal-optional-chaining',
                        '@babel/plugin-proposal-nullish-coalescing-operator'
                    ]
                }
            })
    }
}