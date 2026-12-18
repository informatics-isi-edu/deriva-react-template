# Disable built-in rules
.SUFFIXES:

# a bare `make` lists the targets
.DEFAULT_GOAL:=usage

# make sure NODE_ENV is defined (use production if not defined or invalid)
ifneq ($(NODE_ENV),development)
NODE_ENV:=production
endif

# so npm uses it too (with NODE_ENV=production, npm clean-install skips the dev dependencies)
export NODE_ENV

# env variables needed for installation
WEB_URL_ROOT?=/
WEB_INSTALL_ROOT?=/var/www/html/
ERMRESTJS_REL_PATH?=ermrestjs/
CHAISE_REL_PATH?=chaise/

DERIVA_REACT_APP_REL_PATH?=deriva-react-app/

DERIVA_REACT_APPDIR:=$(WEB_INSTALL_ROOT)$(DERIVA_REACT_APP_REL_PATH)

#base paths
CHAISE_BASE_PATH:=$(WEB_URL_ROOT)$(CHAISE_REL_PATH)
ERMRESTJS_BASE_PATH:=$(WEB_URL_ROOT)$(ERMRESTJS_REL_PATH)
DERIVA_REACT_APP_BASE_PATH:=$(WEB_URL_ROOT)$(DERIVA_REACT_APP_REL_PATH)

# Node module dependencies
MODULES=node_modules

# the source code
SOURCE=src

# where created bundles will reside
DIST=dist

# react bundle location
REACT_BUNDLES_FOLDERNAME=bundles
REACT_BUNDLES=$(DIST)/react/$(REACT_BUNDLES_FOLDERNAME)

# config/<app>-config-sample.js is committed. config/<app>-config.js is the deployment's own copy (gitignored).
CONFIG=config
CONFIG_FILES:=$(patsubst %-sample.js,%.js,$(wildcard $(CONFIG)/*-config-sample.js))

# create a missing config file from its sample. an existing one is never overwritten.
$(CONFIG)/%-config.js:
	cp $(CONFIG)/$*-config-sample.js $@

# version number added to all the assets
BUILD_VERSION:=$(shell date -u +%Y%m%d%H%M%S)

# build version will change everytime it's called
$(BUILD_VERSION):


# ------------------ targets ------------------ #

# install packages (honors NODE_ENV)
# using clean-install instead of install to ensure usage of package-lock.json
.PHONY: npm-install-modules
npm-install-modules:
	@npm clean-install --loglevel=error

# install packages needed for production and development, regardless of NODE_ENV
.PHONY: npm-install-all-modules
npm-install-all-modules:
	@NODE_ENV=development npm clean-install --include=dev

# run webpack to build the react folder and bundles in it
run-webpack: $(SOURCE) $(BUILD_VERSION)
	$(info - creating webpack bundles)
	@npx webpack --config ./webpack/main.config.js --env BUILD_VARIABLES.BUILD_VERSION=$(BUILD_VERSION) --env BUILD_VARIABLES.DERIVA_REACT_APP_BASE_PATH=$(DERIVA_REACT_APP_BASE_PATH) --env BUILD_VARIABLES.CHAISE_BASE_PATH=$(CHAISE_BASE_PATH) --env BUILD_VARIABLES.ERMRESTJS_BASE_PATH=$(ERMRESTJS_BASE_PATH)

# make sure we're not deploying to the root of a (possibly remote) filesystem
.PHONY: dont_deploy_in_root
dont_deploy_in_root:
	@echo "$(DERIVA_REACT_APPDIR)" | grep -Evq "^/$$|.*:/$$"

print-variables:
	@mkdir -p $(DIST)
	$(info =================)
	$(info NODE_ENV:=$(NODE_ENV))
	$(info BUILD_VERSION=$(BUILD_VERSION))
	$(info building and deploying to: $(DERIVA_REACT_APPDIR))
	$(info web apps will be accessed using: $(DERIVA_REACT_APP_BASE_PATH))
	$(info Chaise must already be deployed and accessible using: $(CHAISE_BASE_PATH))
	$(info ERMrestJS must already be deployed and accessible using: $(ERMRESTJS_BASE_PATH))
	$(info =================)

# install all the dependencies
.PHONY: deps
deps: npm-install-modules

.PHONY: lint
lint: $(SOURCE)
	@npx eslint src --quiet

.PHONY: lint-w-warn
lint-w-warn: $(SOURCE)
	@npx eslint src

# Rule to clean project directory
.PHONY: clean
clean:
	@rm -rf $(DIST) || true

# Rule to clean the node modules
.PHONY: distclean
distclean: clean
	@rm -rf $(MODULES) || true


# Rule to create the package.
.PHONY: dist-wo-deps
dist-wo-deps: print-variables run-webpack

# Rule to install the dependencies and create the package
$(DIST): deps dist-wo-deps

# deploy the apps. config files are left alone, so the deployed ones are kept (see deploy-w-config).
# the bundles folder is sent separately with --delete: its file names are content hashes, so older files must be removed.
.PHONY: deploy
deploy: dont_deploy_in_root print-variables
	$(info - deploying the package)
	@rsync -avz --exclude='$(REACT_BUNDLES_FOLDERNAME)' $(DIST)/react/ $(DERIVA_REACT_APPDIR)
	@rsync -avz --delete $(REACT_BUNDLES) $(DERIVA_REACT_APPDIR)

# deploy the apps and the config folder, creating any missing config file from its sample
.PHONY: deploy-w-config
deploy-w-config: deploy $(CONFIG_FILES)
	$(info - deploying the config folder)
	@rsync -avz --exclude='*-sample.js' $(CONFIG) $(DERIVA_REACT_APPDIR)

# run dist and deploy with proper uesrs (GNU). only works with root user
.PHONY: root-install
root-install:
	su $(shell stat -c "%U" Makefile) -c "make dist"
	make deploy

# run dist and deploy with proper uesrs (FreeBSD and MAC OS X). only works with root user
.PHONY: root-install-alt
root-install-alt:
	su $(shell stat -f '%Su' Makefile) -c "make dist"
	make deploy


#Rules for help/usage
.PHONY: help usage
help: usage
usage:
	@echo "Usage: make [target]"
	@echo "Available targets:"
	@echo "  clean                            remove the files and folders created during installation"
	@echo "  distclean                        the same as clean, and also removes npm dependencies"
	@echo "  deps                             install npm dependencies (honors NODE_ENV)"
	@echo "  npm-install-all-modules          install all npm dependencies, including the dev ones"
	@echo "  lint                             run eslint for the source folder"
	@echo "  lint-w-warn                      run eslint for the source folder and print warnings as well"
	@echo "  dist                             local install of node dependencies, build the app(s)."
	@echo "  dist-wo-deps                     build the app(s)."
	@echo "  deploy                           deploy the app(s)."
	@echo "  deploy-w-config                  deploy the app(s) and the config files (missing ones are created from the samples)."
	@echo "  root-install                     should only be used as root. will use dist with proper user and then deploy, for GNU systems"
	@echo "  root-install-alt                 should only be used as root. will use dist with proper user and then deploy, for FreeBSD and MAC OS X"
