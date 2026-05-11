#!/bin/bash

cd gitattributes
git pull origin master
cd ..

pwd
if [[ `git status --porcelain` ]]; then
  echo "status: Updating templates"
  git add .
  git commit -m "Upading templates from https://github.com/gitattributes/gitattributes"
else
  echo "status: No updates"
fi
