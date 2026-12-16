'use strict';

/**
 * Grunt module
 */
module.exports = function(grunt) {

  /**
   * PLUGIN CONFIGS
   * =============================
   */

   /**
   * Directories structure
   */
  var dirs = {
    tmp: '.tmp',
    src: 'src',
    build: 'build',
    assets: '/assets',
    bower: grunt.file.readJSON('.bowerrc').directory,
    sass: '<%= dir.assets %>/_scss',
    css: '<%= dir.assets %>/css',
    js: '<%= dir.assets %>/js',
    images: '<%= dir.assets %>/img',
    fonts: '<%= dir.assets %>/fonts'
  };

  /**
   * Grunt config
   */
  grunt.initConfig({
    dir: dirs,

    /**
     * Get package info
     */
    pkg: grunt.file.readJSON('package.json'),

    /**
     * Theme banner
     * Dynamically appended to CSS/JS files
     * Inherits text from package.json
     */
    tag: {
      banner: '/*!\n' +
              ' * <%= pkg.name %>\n' +
              ' * <%= pkg.description %>\n' +
              ' * <%= pkg.url %>\n' +
              ' * @author <%= pkg.author.name %> <%= pkg.author.url %>\n' +
              ' * @version <%= pkg.version %>\n' +
              ' * Copyright <%= pkg.copyright %>. <%= pkg.license %> licensed.\n' +
              ' */\n'
    },

    /**
     * Clean temporarys and assets directories before release
     */
    clean: {
      build: {
        files: [{
          dot: true,
          src: [
            '.sass-cache',
            '<%= dir.tmp %>',
            'build'
          ]
        }]
      },
      release: {
        files: [{
          dot: true,
          src: [
            'assets',
            'partials',
            '*.hbs'
          ]
        }]
      }
    },

    /**
     * JSHint
     * Manage the options inside .jshintrc file
     */
    jshint: {
      files: ['<%= dir.src %><%= dir.js %>/**/*.js'],
      options: {
        jshintrc: '.jshintrc'
      },
      build: [
        'Gruntfile.js',
        '<%= dir.dev %><%= dir.js %>/**/*.js',
        '!<%= dir.dev %><%= dir.bower %>/**/*'
      ],
      report: [
        '<%= dir.src %><%= dir.js %>/**/*.js'
      ]
    },

    /**
     * CSSLint
     * Manage the options inside .csslintrc file
     */
    csslint: {
      options: {
        csslintrc: '.csslintrc'
      },
      report: {
        src: ['<%= dir.src %><%= dir.css %>/**/*.css']
      }
    },

    /**
     * CSS redundancy analyzer
     */
    csscss: {
      options: {
        bundleExec: true,
        minMatch: 2,
        ignoreSassMixins: false,
        colorize: true,
        shorthand: false,
        verbose: true
      },
      report: {
        src: [
          '<%= dir.src %><%= dir.css %>/**/*.css',
          '<%= dir.src %><%= dir.sass %>/*.{scss,sass}'
        ]
      }
    },

    /**
     * Concatenate CSS and JavaScript files and appends theme banner
     * Bundles are referenced by the `build:` blocks in src/default.hbs
     */
    concat: {
      options: {
        stripBanners: true,
        nonull: true,
        banner: '<%= tag.banner %>'
      },
      css: {
        src: [
          '<%= dir.bower %>/font-awesome/css/font-awesome.css',
          '<%= dir.bower %>/nprogress/nprogress.css',
          '<%= dir.bower %>/prism/themes/prism.css',
          '<%= dir.tmp %><%= dir.css %>/style.css'
        ],
        dest: '<%= dir.tmp %>/concat<%= dir.css %>/main.min.css'
      },
      headJs: {
        src: [
          '<%= dir.bower %>/modernizr/modernizr.js'
        ],
        dest: '<%= dir.tmp %>/concat<%= dir.js %>/head-scripts.min.js'
      },
      footJs: {
        src: [
          '<%= dir.bower %>/fastclick/lib/fastclick.js',
          '<%= dir.bower %>/nprogress/nprogress.js',
          '<%= dir.bower %>/prism/prism.js',
          '<%= dir.bower %>/jquery-pjax/jquery.pjax.js',
          '<%= dir.src %><%= dir.js %>/drawer.js',
          '<%= dir.src %><%= dir.js %>/imageLoader.js',
          '<%= dir.src %><%= dir.js %>/scripts.js'
        ],
        dest: '<%= dir.tmp %>/concat<%= dir.js %>/foot-scripts.min.js'
      }
    },

    /**
     * Uglify (minify) JavaScript files
     * Compresses and minifies all JavaScript and appends theme banner
     */
    uglify: {
      options: {
        banner: '<%= tag.banner %>'
      },
      headJs: {
        files: [{
          src: '<%= dir.tmp %>/concat<%= dir.js %>/head-scripts.min.js',
          dest: '<%= dir.build %><%= dir.js %>/head-scripts.min.js'
        }]
      },
      footJs: {
        files: [{
          src: '<%= dir.tmp %>/concat<%= dir.js %>/foot-scripts.min.js',
          dest: '<%= dir.build %><%= dir.js %>/foot-scripts.min.js'
        }]
      }
    },

    /**
     * Minify CSS files
     * Compresses and minifies the concatenated CSS
     */
    cssmin: {
      build: {
        options: {
          report: 'gzip'
        },
        files: [{
          src: '<%= dir.tmp %>/concat<%= dir.css %>/main.min.css',
          dest: '<%= dir.build %><%= dir.css %>/main.min.css'
        }]
      }
    },

    /**
     * Minify concated CSS files
     * Compresses and minifies CSS
     */
    csso: {
      build: {
        options: {
          banner: '<%= tag.banner %>',
          report: 'gzip'
        },
        files: [{
          expand: true,
          cwd: '<%= dir.build %><%= dir.css %>',
          src: '**/*.css',
          dest: '<%= dir.build %><%= dir.css %>'
        }]
      }
    },

    /**
     * Compresses SVG files
     * Compresses all svg
     */
    svgmin: {
      build: {
        files: [{
          expand: true,
          cwd: '<%= dir.build %><%= dir.images %>',
          src: '**/*.svg',
          dest: '<%= dir.build %><%= dir.images %>'
        }]
      }
    },

    /**
     * Compile Sass/SCSS files
     * Compiles all Sass/SCSS files
     */
    sass: {
      build: {
        options: {
          implementation: require('sass'),
          style: 'compressed'
        },
        files: [{
          expand: true,
          cwd: '<%= dir.src %><%= dir.sass %>',
          src: '*.{sass,scss}',
          dest: '<%= dir.tmp %><%= dir.css %>',
          ext: '.css'
        }]
      }
    },

    /**
     * Autoprefix all CSS files
     */
    autoprefixer: {
      build: {
        src: '<%= dir.build %><%= dir.css %>/*.css'
      }
    },

    /**
     * Revisioning all static assets
     */
    rev: {
      build: {
        files: {
          src: [
            '<%= dir.build %>/**/*.{js,css,gif,jpg,jpeg,png,svg,webp,eot*,ttf,woff}'
          ]
        }
      }
    },

    /**
     * Copy all files to build/release folder
     */
    copy: {
      build: {
        files: [
          {
            expand: true,
            flatten: true,
            cwd: '<%= dir.bower %>',
            src: ['**/font*/*.{svg,eot*,ttf,woff,otf}'],
            dest: '<%= dir.build %><%= dir.fonts %>/',
            filter: 'isFile'
          },
          {
            expand: true,
            dot: true,
            cwd: '<%= dir.src %>',
            src: [
              // Usemin moves css and js files with concat.
              // Add other files and patterns your site
              // reqires for distrobution here, e.g., Bower components that
              // aren't in a usemin block.
              '*.{ico,png,md,hbs}',
              'partials/**/*',
              '<%= dir.images %>/**/*',
              '<%= dir.fonts %>/**/*'
            ],
            dest: '<%= dir.build %>'
          }
        ]
      },
      prism: {
        files: [{
          expand: true,
          cwd: 'node_modules/prismjs',
          src: ['prism.js', 'themes/prism.css'],
          dest: '<%= dir.bower %>/prism/'
        }]
      },
      release: {
        files: [{
          expand: true,
          dot: true,
          cwd: '<%= dir.build %>',
          src: ['**'],
          dest: ''
        }]
      }
    },

    /**
     * Bump version on package.json and bower.json
     */
    bump: {
      options: {
        files: ['package.json', 'bower.json'],
        updateConfigs: ['pkg'],
        commit: true,
        commitMessage: 'Release v%VERSION%',
        commitFiles: ['-a'],
        createTag: true,
        tagName: 'v%VERSION%',
        push: true,
        pushTo: 'origin'
      }
    },

    /**
     * Auto generate Changelog based on git metadata
     */
    changelog: {
      options: {
        github: 'oswaldoacauan/ghostium'
      }
    },
  });

  /**
   * REQUIRES
   * =============================
   */

  /**
   * Dynamically load npm tasks
   */
  Object.keys(grunt.file.readJSON('package.json').devDependencies)
    .filter(function(name) { return /^grunt-/.test(name); })
    .forEach(grunt.loadNpmTasks);

  /**
   * Autoprefixer task
   * Runs autoprefixer through PostCSS on each CSS file
   */
  grunt.registerMultiTask('autoprefixer', 'Add vendor prefixes to CSS files', function() {
    var done = this.async();
    var processor = require('postcss')([require('autoprefixer')({
      overrideBrowserslist: [
        'last 2 version',
        'safari 6',
        'ie 9',
        'opera 12.1',
        'ios 6',
        'android 4',
        '> 1%'
      ]
    })]);

    Promise.all(this.filesSrc.map(function(file) {
      return processor.process(grunt.file.read(file), { from: file, to: file }).then(function(result) {
        grunt.file.write(file, result.css);
      });
    })).then(function() {
      done();
    }, function(err) {
      grunt.log.error(err.message);
      done(false);
    });
  });

  /**
   * Htmlrefs task
   * Replaces `build:css` / `build:js` blocks in the templates with a tag
   * pointing at the revisioned bundle (rev runs before this task)
   */
  grunt.registerTask('htmlrefs', 'Point build blocks at revisioned bundles', function() {
    var path = require('path');
    var blocks = /<!-- build:(css|js)(?:\([^)]*\))? (\S+) -->[\s\S]*?<!-- endbuild -->/g;

    grunt.file.expand(dirs.build + '/**/*.hbs').forEach(function(file) {
      var html = grunt.file.read(file).replace(blocks, function(block, type, target) {
        var bundle = dirs.build + target;
        var revved = grunt.file.expand(path.dirname(bundle) + '/*.' + path.basename(bundle));
        var url = revved.length ? revved[0].slice(dirs.build.length) : target;

        return type === 'css' ?
          '<link rel="stylesheet" href="' + url + '">' :
          '<script src="' + url + '"></script>';
      });

      grunt.file.write(file, html);
    });
  });

  /**
   * TASKS
   * =============================
   */

  /**
   * Report task
   * Run `grunt report` on the command line
   */
  grunt.registerTask('report', [
    'jshint:report',
    'csscss:report',
    'csslint:report'
  ]);

  /**
   * Build task
   * Run `grunt build` on the command line
   * Compile and compress everything
   */
  grunt.registerTask('build', 'Compile and compress everything', [
    'clean:build',
    'copy:prism',
    'sass:build',
    'concat',
    'cssmin',
    'uglify',
    'rev',
    'copy:build',
    'htmlrefs',
    'svgmin:build',
    'autoprefixer:build',
    'csso:build'
  ]);

  /**
   * Dry-run task
   * Run `grunt dryrun` on the command line
   * Build and move bundled files to root
   */
  grunt.registerTask('dryrun', 'Build and move bundled files to root', [
    'build',
    'clean:release',
    'copy:release',
    'clean:build'
  ]);

  /**
   * Release task
   * Run `grunt release` on the command line
   * Build, move builded files to root, bump and update changelog
   */
  grunt.registerTask(
    'release',
    'Build, move builded files to root, bump and update changelog',
    function(versionType) {
      grunt.task.run('bump-only' + (versionType ? ':' + versionType : ''));
      grunt.task.run([
        'dryrun',
        'changelog'
      ]);
      grunt.task.run('bump-commit');
    }
  );

  /**
   * Default task build and report
   * Run `grunt` on the command line
   */
  grunt.registerTask('default', [
    'build',
    'report'
  ]);
};
